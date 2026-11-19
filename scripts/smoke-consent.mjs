import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { readFile, readdir, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const { chromium } = await import(process.env.BLOOMFIELD_PLAYWRIGHT_MODULE || 'playwright-core')
const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const sourcePages = (await readdir(new URL('../public/', import.meta.url))).filter(name => name.endsWith('.html'))
const key = 'bloomfield-cookie-consent-v1'
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpeg': 'image/jpeg', '.jpg': 'image/jpeg', '.ico': 'image/x-icon' }
let origin
const server = createServer(async (request, response) => {
  try {
    const path = new URL(request.url, origin).pathname
    if (path.startsWith('/api/')) {
      response.setHeader('Content-Type', 'application/json')
      response.end(JSON.stringify({ ok: true, valid: true, code: 'TEST', discountAmount: 1000, freeDelivery: false, message: 'Test discount' }))
      return
    }
    const relative = sourcePages.includes(path.slice(1) + '.html') ? path.slice(1) + '.html'
      : /\.[a-z0-9]+$/i.test(path) ? decodeURIComponent(path).slice(1) : 'index.html'
    if (relative.split('/').includes('..')) throw new Error('Invalid path')
    const extension = relative.match(/\.[a-z0-9]+$/i)?.[0]
    response.setHeader('Content-Type', mime[extension] || 'application/octet-stream')
    response.end(await readFile(dist + relative))
  } catch {
    response.statusCode = 404
    response.end('Not found')
  }
})
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
origin = 'http://127.0.0.1:' + server.address().port
const tracker = url => /googletagmanager\.com|clarity\.ms|connect\.facebook\.net|facebook\.com\/tr|google-analytics\.com|\/_vercel\/insights/.test(url)
let browser
let checks = 0
try {
  browser = await chromium.launch({ headless: true, args: ['--no-sandbox'], ...(process.env.BLOOMFIELD_CHROMIUM_PATH ? { executablePath: process.env.BLOOMFIELD_CHROMIUM_PATH } : {}) })
  for (const viewport of [{ width: 1440, height: 1000 }, { width: 768, height: 1024 }, { width: 390, height: 844 }]) {
    async function scenario(label, action, options = {}) {
      const context = await browser.newContext({ viewport, serviceWorkers: 'block', ...options })
      const requests = []
      const errors = []
      await context.route('**/*', route => {
        const url = route.request().url()
        if (tracker(url)) {
          requests.push(url)
          return route.fulfill({ status: 200, contentType: 'application/javascript', body: '' })
        }
        if (!url.startsWith(origin + '/')) return route.fulfill({ status: 204, body: '' })
        return route.continue()
      })
      const page = await context.newPage()
      page.on('pageerror', error => errors.push(error.message))
      try {
        await action({ page, context, requests })
        assert.deepEqual(errors, [], label)
        checks += 1
        console.log(`PASS ${viewport.width}px ${label}`)
      } finally { await context.close() }
    }

    for (const path of ['/', ...sourcePages.map(name => '/' + name.slice(0, -5))]) {
      await scenario('no optional requests on first visit ' + path, async ({ page, requests }) => {
        await page.goto(origin + path)
        await page.locator('[data-bf-banner]').waitFor({ state: 'visible' })
        await page.waitForTimeout(100)
        assert.equal(requests.length, 0)
        assert.equal(await page.locator('script[data-bf-optional]').count(), 0)
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false)
        if (path === '/' && process.env.BLOOMFIELD_CONSENT_SCREENSHOTS_PATH && viewport.width !== 768) {
          await mkdir(process.env.BLOOMFIELD_CONSENT_SCREENSHOTS_PATH, { recursive: true })
          await page.screenshot({ path: `${process.env.BLOOMFIELD_CONSENT_SCREENSHOTS_PATH}/consent-${viewport.width}px.png` })
        }
      })
    }

    await scenario('reject persists and shopping stays usable', async ({ page, requests }) => {
      await page.goto(origin + '/shop')
      await page.locator('[data-bf-reject]').click()
      await page.locator('[data-bf-settings]').waitFor({ state: 'visible' })
      await page.locator('[data-add="the-seraphina"]').first().click()
      await page.goto(origin + '/cart')
      assert.match(await page.locator('main').innerText(), /Seraphina/)
      await page.reload()
      assert.equal(await page.locator('[data-bf-banner]').isVisible(), false)
      assert.equal(requests.length, 0)
      assert.equal(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).analytics, key), false)
    })

    for (const category of ['analytics', 'marketing']) {
      await scenario(category + ' only; no other category and no replay of earlier events', async ({ page, requests }) => {
        await page.goto(origin + '/shop?private=synthetic-reference')
        await page.evaluate(() => {
          window.BloomfieldConsent.event('purchase', { value: 111 })
          window.BloomfieldConsent.marketingEvent('Purchase', { value: 111 })
        })
        await page.locator('[data-bf-customise]').click()
        await page.locator(`[name="bf-${category}"]`).check()
        await page.locator('[data-bf-save]').click()
        await page.waitForTimeout(100)
        const scripts = await page.locator('script[data-bf-optional]').evaluateAll(elements => elements.map(element => element.src))
        assert.equal(scripts.length, category === 'analytics' ? 3 : 1)
        assert.equal(requests.some(url => url.includes('facebook')), category === 'marketing')
        assert.equal(requests.some(url => url.includes('googletagmanager')), category === 'analytics')
        if (category === 'analytics') {
          assert.equal(await page.locator('script[data-disable-auto-track="1"]').count(), 1)
          const events = await page.evaluate(() => (window.dataLayer || []).map(entry => Array.from(entry)))
          assert.equal(events.filter(entry => entry[1] === 'purchase').length, 0)
          assert(!JSON.stringify(events).includes('private='))
        } else {
          assert.equal(await page.evaluate(() => window.fbq.queue.filter(entry => entry[1] === 'Purchase').length), 0)
        }
        await page.evaluate(() => {
          window.BloomfieldConsent.event('purchase', { value: 222 })
          window.BloomfieldConsent.marketingEvent('Purchase', { value: 222 })
        })
        if (category === 'analytics') assert.equal(await page.evaluate(() => window.dataLayer.filter(entry => entry[1] === 'purchase').length), 1)
        else assert.equal(await page.evaluate(() => window.fbq.queue.filter(entry => entry[1] === 'Purchase').length), 1)
      })
    }

    await scenario('withdrawal reloads without losing cart or checkout details', async ({ page, requests }) => {
      await page.goto(origin + '/')
      await page.locator('[data-bf-accept]').click()
      await page.waitForFunction(() => document.querySelectorAll('script[data-bf-optional]').length === 4)
      await page.evaluate(() => {
        localStorage.setItem('bloomfield-cart', '[{"id":"the-seraphina","qty":1,"addOns":[]}]')
        localStorage.setItem('bloomfield-checkout-draft', '{"fullName":"Synthetic customer"}')
        document.cookie = '_ga=SYNTHETIC; path=/'
        document.cookie = '_fbp=SYNTHETIC; path=/'
      })
      await page.locator('[data-bf-settings]').click()
      await page.locator('[name="bf-analytics"]').uncheck()
      await page.locator('[name="bf-marketing"]').uncheck()
      requests.length = 0
      await Promise.all([page.waitForEvent('load'), page.locator('[data-bf-save]').click()])
      await page.locator('[data-bf-settings]').waitFor({ state: 'visible' })
      assert.equal(requests.length, 0)
      const snapshot = await page.evaluate(() => ({ cart: localStorage.getItem('bloomfield-cart'), draft: localStorage.getItem('bloomfield-checkout-draft'), cookies: document.cookie }))
      assert(snapshot.cart.includes('the-seraphina'))
      assert(snapshot.draft.includes('Synthetic customer'))
      assert(!snapshot.cookies.includes('_ga='))
      assert(!snapshot.cookies.includes('_fbp='))
    })

    await scenario('keyboard choices are initially off and Escape is not acceptance', async ({ page, requests }) => {
      await page.goto(origin + '/')
      await page.locator('[data-bf-customise]').focus()
      await page.keyboard.press('Enter')
      const dialog = page.locator('dialog.bf-cookie-dialog')
      await dialog.waitFor({ state: 'visible' })
      assert.equal(await page.locator('[name="bf-analytics"]').isChecked(), false)
      assert.equal(await page.locator('[name="bf-marketing"]').isChecked(), false)
      assert.equal(await dialog.evaluate(element => element.scrollHeight > element.clientHeight ? getComputedStyle(element).overflowY === 'auto' : true), true)
      await page.keyboard.press('Escape')
      assert.equal(await page.locator('[data-bf-banner]').isVisible(), true)
      assert.equal(requests.length, 0)
    })

    await scenario('blocked storage cannot enable tracking even after Accept all', async ({ page, context, requests }) => {
      await context.addInitScript(() => {
        Storage.prototype.getItem = function () { throw new Error('Storage blocked') }
        Storage.prototype.setItem = function () { throw new Error('Storage blocked') }
      })
      await page.goto(origin + '/')
      await page.locator('[data-bf-accept]').click()
      await page.locator('[data-bf-storage-warning]').waitFor({ state: 'visible' })
      assert.equal(requests.length, 0)
      await page.reload()
      await page.locator('[data-bf-banner]').waitFor({ state: 'visible' })
      assert.equal(requests.length, 0)
    })

    await scenario('read-only storage cannot revive an old grant on repeated loads', async ({ page, context, requests }) => {
      await context.addInitScript(key => {
        localStorage.setItem(key, JSON.stringify({ version: 1, analytics: true, marketing: true, updatedAt: Date.now() - 1000 }))
        localStorage.setItem('bloomfield-cart', '[{"id":"the-seraphina","qty":1}]')
        Storage.prototype.setItem = function () { throw new Error('Storage read only') }
        Storage.prototype.removeItem = function () { throw new Error('Storage read only') }
      }, key)
      await page.goto(origin + '/')
      await page.locator('[data-bf-banner]').waitFor({ state: 'visible' })
      assert.equal(requests.length, 0)
      await page.locator('[data-bf-accept]').click()
      await page.locator('[data-bf-storage-warning]').waitFor({ state: 'visible' })
      await page.goto(origin + '/shop')
      await page.locator('[data-bf-banner]').waitFor({ state: 'visible' })
      assert.equal(requests.length, 0)
      assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('bloomfield-cart'))[0].id), 'the-seraphina')
    })

    await scenario('missing consent runtime fails closed without breaking the shop', async ({ page, requests }) => {
      await page.route('**/consent.js', route => route.abort('failed'))
      await page.goto(origin + '/shop')
      await page.locator('[data-add="the-seraphina"]').first().waitFor()
      assert.equal(requests.length, 0)
    })

    await scenario('cross-tab withdrawal stops tracking in both tabs', async ({ page, context, requests }) => {
      await page.goto(origin + '/')
      await page.locator('[data-bf-accept]').click()
      const other = await context.newPage()
      await other.goto(origin + '/shop')
      await other.waitForFunction(() => document.querySelectorAll('script[data-bf-optional]').length === 4)
      await page.locator('[data-bf-settings]').click()
      await page.locator('[name="bf-analytics"]').uncheck()
      await page.locator('[name="bf-marketing"]').uncheck()
      requests.length = 0
      await Promise.all([page.waitForEvent('load'), other.waitForEvent('load'), page.locator('[data-bf-save]').click()])
      assert.equal(await other.locator('script[data-bf-optional]').count(), 0)
      assert.equal(requests.length, 0)
    })

    await scenario('no-JavaScript fallback never sends a Meta pixel', async ({ page, requests }) => {
      await page.goto(origin + '/')
      assert.equal(requests.length, 0)
      assert.match(await page.locator('body').innerText(), /turn on JavaScript/)
    }, { javaScriptEnabled: false })
  }
  console.log(`${checks} consent browser checks passed. Vendor scripts were intercepted; no real tracking, payment, database or mail calls.`)
} finally {
  await browser?.close()
  server.closeAllConnections()
  await new Promise(resolve => server.close(resolve))
}
