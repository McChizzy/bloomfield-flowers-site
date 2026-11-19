import assert from 'node:assert/strict'

const { chromium } = await import(process.env.BLOOMFIELD_PLAYWRIGHT_MODULE || 'playwright-core')
const origin = process.env.BLOOMFIELD_PREVIEW_URL || 'http://127.0.0.1:4207'
assert(['127.0.0.1', 'localhost'].includes(new URL(origin).hostname), 'Use an isolated loopback preview, not a live site')
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'], ...(process.env.BLOOMFIELD_CHROMIUM_PATH ? { executablePath: process.env.BLOOMFIELD_CHROMIUM_PATH } : {}) })
let checks = 0
try {
  for (const viewport of [{ width: 1440, height: 1000 }, { width: 768, height: 1024 }, { width: 390, height: 844 }]) {
    const context = await browser.newContext({ viewport, serviceWorkers: 'block' })
    const errors = []
    await context.route('**/*', route => {
      const url = route.request().url()
      if (url.includes('/api/')) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) })
      if (!url.startsWith(origin + '/') || url.includes('/_vercel/')) return route.fulfill({ status: 204, body: '' })
      return route.continue()
    })
    await context.addInitScript(() => {
      localStorage.setItem('bloomfield-cookie-consent-v1', JSON.stringify({ version: 1, analytics: false, marketing: false, updatedAt: Date.now() }))
    })
    const page = await context.newPage()
    page.on('pageerror', error => errors.push(error.message))
    async function check(label, action) {
      await action()
      assert.deepEqual(errors, [], label)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, label)
      checks += 1
      console.log(`PASS ${viewport.width}px ${label}`)
    }

    await check('lily anchor loads with the care guide and cookie settings', async () => {
      await page.goto(origin + '/flower-care#lily-care')
      await page.locator('#lily-care').waitFor()
      assert.match(await page.locator('#lily-care').innerText(), /cat/i)
      assert.equal(await page.locator('[data-bf-settings]').isVisible(), true)
    })
    await check('malformed percent-encoded fragment does not break page boot', async () => {
      await page.goto(origin + '/flower-care#%E0%A4%A')
      await page.locator('#lily-care').waitFor()
      await page.locator('a[href="/shop"]:visible').first().click()
      await page.waitForURL(origin + '/shop')
      await page.locator('[data-add="the-seraphina"]').first().waitFor()
    })
    await check('legacy hash routes still migrate', async () => {
      await page.goto(origin + '/#/flower-care')
      await page.locator('#lily-care').waitFor()
      assert.equal(new URL(page.url()).pathname, '/flower-care')
    })
    await check('lily product link navigates to the guide and browser Back returns', async () => {
      await page.goto(origin + '/product/mixed-lily')
      await page.locator('.lily-product-note a').click()
      await page.waitForURL(origin + '/flower-care#lily-care')
      await page.locator('#lily-care').waitFor()
      await page.goBack()
      await page.locator('.lily-product-note').waitFor()
    })
    await check('same-page guide anchor scrolls without breaking navigation', async () => {
      await page.goto(origin + '/flower-care')
      await page.locator('.lily-jump-pill').click()
      await page.waitForURL(origin + '/flower-care#lily-care')
      await page.waitForFunction(() => document.getElementById('lily-care').getBoundingClientRect().top < 300)
    })
    await check('basket and checkout survive navigation with tracking rejected', async () => {
      await page.goto(origin + '/shop')
      await page.locator('[data-add="the-seraphina"]').first().click()
      await page.goto(origin + '/cart')
      assert.match(await page.locator('main').innerText(), /Seraphina/)
      await page.goto(origin + '/checkout')
      await page.locator('[data-checkout-form]').waitFor()
      assert.equal(await page.locator('[name="fullName"]').isVisible(), true)
      assert.equal(await page.locator('script[data-bf-optional]').count(), 0)
    })
    await page.clock.install()
    for (const [label, date, expected] of [
      ['teaser', '2026-11-19T09:00:00Z', /starts Friday 20 November/],
      ['live sale', '2026-11-20T09:00:00Z', /BFFRIDAY/],
      ['sale ended at noon Nigeria time', '2026-11-27T11:00:00Z', null],
    ]) {
      await check('Black Friday ' + label, async () => {
        await page.clock.setFixedTime(new Date(date))
        await page.goto(origin + '/')
        await page.locator('.promo-ticker').waitFor()
        if (expected) assert.match(await page.locator('.promo-ticker').innerText(), expected)
        else assert.equal(await page.locator('.promo-ticker-campaign').count(), 0)
      })
    }
    await context.close()
  }
  console.log(`${checks} split-release browser checks passed. No live payment or API calls.`)
} finally { await browser.close() }
