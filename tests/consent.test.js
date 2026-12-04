import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import vm from 'node:vm'

const source = readFileSync(new URL('../public/consent.js', import.meta.url), 'utf8')
const storageKey = 'bloomfield-cookie-consent-v1'
const now = Date.parse('2026-11-18T12:00:00Z')
const lifetime = 180 * 24 * 60 * 60 * 1000
const analyticsSources = [
  'https://www.googletagmanager.com/gtag/js?id=G-DVYDV8VK98',
  'https://www.clarity.ms/tag/z0djfw94yh',
  '/_vercel/insights/script.js'
]
const marketingSources = [
  'https://connect.facebook.net/en_US/fbevents.js',
  'https://www.googletagmanager.com/gtag/js?id=AW-18613583436'
]
// First Google queue entries once any category is granted: consent mode defaults to denied, then the start time.
const googleDefaults = [
  ['consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' }],
  ['js', new Date(now).toISOString()]
]
const analyticsGoogleCalls = [
  ['consent', 'update', { analytics_storage: 'granted' }],
  ['config', 'G-DVYDV8VK98', { send_page_view: false, currency: 'NGN', allow_google_signals: false, allow_ad_personalization_signals: false }]
]
const marketingGoogleCalls = [
  ['consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted' }],
  ['config', 'AW-18613583436']
]
const trackingGlobals = ['gtag', 'dataLayer', 'clarity', 'va', 'vaq', 'fbq', '_fbq']

function record(analytics, marketing, updatedAt = now) {
  return { version: 1, analytics, marketing, updatedAt }
}

function snapshot(value) {
  return JSON.parse(JSON.stringify(value))
}

function eventTarget() {
  const listeners = new Map()
  return {
    addEventListener(type, listener, options = {}) {
      const entries = listeners.get(type) || []
      entries.push({ listener, once: options.once === true })
      listeners.set(type, entries)
    },
    dispatch(type, event = {}) {
      const entries = listeners.get(type) || []
      listeners.set(type, entries.filter(entry => !entry.once))
      for (const entry of entries) entry.listener({ type, ...event })
    }
  }
}

function element(tagName) {
  const children = new Map()
  return {
    ...eventTarget(),
    tagName: tagName.toUpperCase(),
    attributes: {},
    innerHTML: '',
    checked: false,
    hidden: false,
    open: false,
    setAttribute(name, value) {
      this.attributes[name] = String(value)
      if (name === 'open') this.open = true
    },
    hasAttribute(name) {
      return Object.hasOwn(this.attributes, name)
    },
    removeAttribute(name) {
      delete this.attributes[name]
      if (name === 'open') this.open = false
    },
    querySelector(selector) {
      const needle = selector === 'dialog' ? '<dialog' : selector.slice(1, -1)
      if (!this.innerHTML.includes(needle)) return null
      if (!children.has(selector)) children.set(selector, element(selector === 'dialog' ? 'dialog' : 'input'))
      return children.get(selector)
    },
    showModal() { this.setAttribute('open', '') },
    close() { this.removeAttribute('open') }
  }
}

function runtime(options = {}) {
  const storage = new Map(Object.entries(options.storage || {}))
  if (Object.hasOwn(options, 'record')) storage.set(storageKey, JSON.stringify(options.record))
  if (Object.hasOwn(options, 'raw')) storage.set(storageKey, options.raw)
  const storageWrites = []
  const storageRemovals = []
  const storageClears = []
  const localStorage = {
    getItem(key) {
      if (options.readUnavailable) throw new Error('Storage access denied')
      return storage.get(key) ?? null
    },
    setItem(key, value) {
      if (options.writeUnavailable) throw new Error('Storage write denied')
      storageWrites.push([key, String(value)])
      storage.set(key, String(value))
    },
    removeItem(key) {
      if (options.removeUnavailable) throw new Error('Storage removal denied')
      storageRemovals.push(key)
      storage.delete(key)
    },
    clear() {
      storageClears.push(true)
      storage.clear()
    }
  }
  const scripts = []
  const mounted = []
  const cookieWrites = []
  const cookies = new Map(Object.entries(options.cookies || {}))
  const document = {
    ...eventTarget(),
    title: 'Bloomfield Flowers',
    readyState: options.readyState || 'complete',
    head: { appendChild(script) { scripts.push(script) } },
    body: { appendChild(node) { mounted.push(node) } },
    createElement: element,
    get cookie() {
      return Array.from(cookies, ([name, value]) => `${name}=${value}`).join('; ')
    },
    set cookie(value) {
      cookieWrites.push(value)
      const [pair] = value.split(';')
      const separator = pair.indexOf('=')
      const name = pair.slice(0, separator)
      if (/Max-Age=0(?:;|$)/.test(value)) cookies.delete(name)
      else cookies.set(name, pair.slice(separator + 1))
    }
  }
  let reloads = 0
  const location = {
    origin: 'https://shop.bloomfieldflowers.com',
    hostname: 'shop.bloomfieldflowers.com',
    pathname: options.pathname || '/',
    search: '?email=private%40example.test&utm_source=test',
    hash: '#private-fragment',
    reload() { reloads += 1 }
  }
  class FixedDate extends Date {
    constructor(...parameters) {
      if (parameters.length) super(...parameters)
      else super(now)
    }
    static now() { return now }
  }
  const window = { ...eventTarget(), document, localStorage, location }
  const context = vm.createContext({ window, document, localStorage, location, Date: FixedDate })
  vm.runInContext(options.sourceTransform ? options.sourceTransform(source) : source, context, { filename: 'public/consent.js', timeout: 1000 })
  return {
    window, document, location, scripts, mounted, cookies, cookieWrites,
    storage, storageWrites, storageRemovals, storageClears,
    consent: window.BloomfieldConsent,
    get reloads() { return reloads },
    click(selector) {
      const target = mounted[0]?.querySelector(selector)
      assert.ok(target, `Missing mounted control: ${selector}`)
      target.dispatch('click', { target })
    },
    choose(analytics, marketing) {
      mounted[0].querySelector('[name="bf-analytics"]').checked = analytics
      mounted[0].querySelector('[name="bf-marketing"]').checked = marketing
      this.click('[data-bf-save]')
    },
    crossTab(value, key = storageKey) {
      const oldValue = storage.get(key) ?? null
      if (key === null) storage.clear()
      else if (value === null) storage.delete(key)
      else storage.set(key, value)
      window.dispatch('storage', { key, oldValue, newValue: value, storageArea: localStorage })
    }
  }
}

function calls(browser, name) {
  const queue = name === 'gtag' ? browser.window.dataLayer
    : name === 'fbq' ? browser.window.fbq?.queue
      : name === 'clarity' ? browser.window.clarity?.q : browser.window.vaq
  return Array.from(queue || [], entry => snapshot(Array.from(entry)))
}

function pageviews(browser) {
  return calls(browser, 'gtag').filter(entry => entry[0] === 'event' && entry[1] === 'page_view')
}

function assertDenied(browser) {
  assert.equal(browser.consent.allows('analytics'), false)
  assert.equal(browser.consent.allows('marketing'), false)
  assert.deepEqual(browser.scripts, [])
  for (const name of trackingGlobals) assert.equal(browser.window[name], undefined, name)
}

function assertCategories(browser, analytics, marketing) {
  assert.equal(browser.consent.allows('analytics'), analytics)
  assert.equal(browser.consent.allows('marketing'), marketing)
  assert.equal(browser.consent.allows('essential'), false)
  assert.equal(browser.consent.allows('version'), false)
  const expected = [...(analytics ? analyticsSources : []), ...(marketing ? marketingSources : [])]
  assert.deepEqual(browser.scripts.map(script => script.src), expected)
  for (const script of browser.scripts) {
    assert.equal(script.async, true)
    assert.equal(script.attributes['data-bf-optional'], '')
  }
  for (const name of ['gtag', 'clarity', 'va']) {
    assert.equal(typeof browser.window[name], analytics ? 'function' : 'undefined', name)
  }
  assert.equal(typeof browser.window.fbq, marketing ? 'function' : 'undefined')
  if (!analytics && !marketing) assert.equal(browser.window.dataLayer, undefined)
  if (!analytics) assert.equal(browser.window.vaq, undefined)
  const googleStart = [...googleDefaults, ...(analytics ? analyticsGoogleCalls : []), ...(marketing ? marketingGoogleCalls : [])]
  // Events (page views, custom events) can sit between set-up calls when categories are granted at different times.
  if (analytics || marketing) {
    assert.deepEqual(calls(browser, 'gtag').filter(entry => entry[0] !== 'event').slice(0, googleStart.length), googleStart)
  }
  if (!marketing) assert.equal(browser.window._fbq, undefined)
  if (analytics) {
    assert.deepEqual(calls(browser, 'clarity'), [['consentv2', { analytics_Storage: 'granted', ad_Storage: 'denied' }]])
    assert.equal(browser.scripts.find(script => script.src === analyticsSources[2]).attributes['data-disable-auto-track'], '1')
  }
  if (marketing) {
    assert.equal(browser.window._fbq, browser.window.fbq)
    assert.deepEqual(calls(browser, 'fbq').slice(0, 2), [['consent', 'grant'], ['init', '1355020789892085']])
  }
}

test('missing consent defaults to deny without tracker scripts, functions, or event queues', () => {
  const browser = runtime()
  browser.consent.event('purchase', { value: 25000 })
  browser.consent.marketingEvent('Purchase', { value: 25000 })
  browser.consent.pageview({ path: '/checkout?email=private#payment' })
  assertDenied(browser)
  assert.deepEqual(browser.storageWrites, [])
  assert.equal(browser.reloads, 0)
})

test('stored rejection persists across loads without rewriting or starting trackers', () => {
  const rejected = record(false, false, now - 1000)
  const browser = runtime({ record: rejected, storage: { cart: '["roses"]' } })
  assertDenied(browser)
  assert.deepEqual(browser.storageWrites, [])
  assert.deepEqual(JSON.parse(browser.storage.get(storageKey)), rejected)
  assert.equal(browser.mounted[0].querySelector('[data-bf-banner]').hidden, true)
  assertDenied(runtime({ storage: Object.fromEntries(browser.storage) }))
  assert.equal(browser.storage.get('cart'), '["roses"]')
})

for (const [label, analytics, marketing] of [
  ['analytics only', true, false],
  ['marketing only', false, true],
  ['all optional categories', true, true]
]) {
  test(`valid stored ${label} starts only the permitted trackers`, () => {
    const browser = runtime({ record: record(analytics, marketing) })
    assertCategories(browser, analytics, marketing)
    assert.deepEqual(browser.storageWrites, [[storageKey + '-check', '1']])
    assert.deepEqual(browser.storageRemovals, [storageKey + '-check'])
  })

  test(`explicit ${label} choice persists the exact record and starts permitted trackers once`, () => {
    const browser = runtime()
    assertDenied(browser)
    if (analytics && marketing) browser.click('[data-bf-accept]')
    else browser.choose(analytics, marketing)
    assert.deepEqual(JSON.parse(browser.storage.get(storageKey)), record(analytics, marketing))
    assertCategories(browser, analytics, marketing)
    browser.choose(analytics, marketing)
    assertCategories(browser, analytics, marketing)
    assert.equal(pageviews(browser).length, analytics ? 1 : 0)
    assert.equal(calls(browser, 'fbq').filter(entry => entry[1] === 'PageView').length, marketing ? 1 : 0)
    assert.equal(browser.reloads, 0)
  })
}

test('explicit rejection is saved and remains denied on the next load', () => {
  const browser = runtime()
  browser.click('[data-bf-reject]')
  assertDenied(browser)
  assert.deepEqual(JSON.parse(browser.storage.get(storageKey)), record(false, false))
  assertDenied(runtime({ storage: Object.fromEntries(browser.storage) }))
})

test('expired, future, and malformed records default to deny', async context => {
  const invalid = [
    ['expired', JSON.stringify(record(true, true, now - lifetime - 1))],
    ['future by one millisecond', JSON.stringify(record(true, true, now + 1))],
    ['invalid JSON', '{broken'],
    ['empty string', ''],
    ['null', 'null'],
    ['array', '[]'],
    ['string', '"accepted"'],
    ['boolean', 'true'],
    ['number', '1'],
    ['empty object', '{}'],
    ['nonfinite timestamp', '{"version":1,"analytics":true,"marketing":true,"updatedAt":1e400}']
  ]
  for (const [label, raw] of invalid) {
    await context.test(label, () => {
      const browser = runtime({ raw })
      assertDenied(browser)
      assert.deepEqual(browser.storageWrites, [])
      assert.equal(browser.storage.get(storageKey), raw)
    })
  }
})

test('unsupported versions and incorrectly typed fields are ignored', async context => {
  const invalid = [
    ['version', 2], ['version', 0], ['version', '1'], ['version', true], ['version', null],
    ['analytics', 'true'], ['analytics', 1], ['analytics', 0], ['analytics', null], ['analytics', {}], ['analytics', []],
    ['marketing', 'false'], ['marketing', 1], ['marketing', 0], ['marketing', null], ['marketing', {}], ['marketing', []],
    ['updatedAt', String(now)], ['updatedAt', null], ['updatedAt', true], ['updatedAt', {}], ['updatedAt', []]
  ]
  for (const [field, value] of invalid) {
    await context.test(`${field}=${JSON.stringify(value)}`, () => {
      assertDenied(runtime({ record: { ...record(true, true), [field]: value } }))
    })
  }
  for (const field of ['version', 'analytics', 'marketing', 'updatedAt']) {
    await context.test(`missing ${field}`, () => {
      const incomplete = record(true, true)
      delete incomplete[field]
      assertDenied(runtime({ record: incomplete }))
    })
  }
})

test('the 180-day validity boundary is exclusive to the millisecond', () => {
  assertCategories(runtime({ record: record(true, true, now - lifetime + 1) }), true, true)
  assertDenied(runtime({ record: record(true, true, now - lifetime) }))
  assertDenied(runtime({ record: record(true, true, now - lifetime - 1) }))
  assertCategories(runtime({ record: record(true, true, now) }), true, true)
  assertDenied(runtime({ record: record(true, true, now + 1) }))
})

test('unavailable storage reads fail closed even when a stored grant exists', () => {
  const browser = runtime({ record: record(true, true), readUnavailable: true })
  browser.consent.event('purchase')
  browser.consent.marketingEvent('Purchase')
  browser.consent.pageview({ path: '/checkout' })
  assertDenied(browser)
  assert.deepEqual(browser.storageWrites, [])
})

test('unavailable storage writes fail closed when accepting optional tracking', () => {
  const browser = runtime({ readUnavailable: true, writeUnavailable: true })
  assertDenied(browser)
  assert.doesNotThrow(() => browser.click('[data-bf-accept]'))
  assertDenied(browser)
  assert.equal(browser.storage.has(storageKey), false)
})

test('a readable stored grant in read-only storage remains denied on repeated loads', () => {
  const saved = record(true, true)
  for (let attempt = 0; attempt < 3; attempt++) {
    const browser = runtime({ record: saved, writeUnavailable: true, removeUnavailable: true, storage: { cart: '["roses"]' } })
    assertDenied(browser)
    browser.click('[data-bf-accept]')
    assertDenied(browser)
    assert.deepEqual(JSON.parse(browser.storage.get(storageKey)), saved)
    assert.equal(browser.storage.get('cart'), '["roses"]')
  }
})

test('failed withdrawal writes and removals cannot reactivate an old grant after reload', () => {
  const options = { record: record(true, true), storage: { cart: '["roses"]' } }
  const browser = runtime(options)
  assertCategories(browser, true, true)
  options.writeUnavailable = true
  options.removeUnavailable = true
  browser.choose(false, false)
  assert.equal(browser.consent.allows('analytics'), false)
  assert.equal(browser.consent.allows('marketing'), false)
  assert.equal(browser.reloads, 1)
  for (let attempt = 0; attempt < 2; attempt++) {
    const reloaded = runtime({ storage: Object.fromEntries(browser.storage), writeUnavailable: true, removeUnavailable: true })
    assertDenied(reloaded)
    assert.equal(reloaded.storage.get('cart'), '["roses"]')
  }
})

test('pending events are dropped instead of replayed after granting consent', () => {
  const browser = runtime()
  browser.consent.event('pending_analytics', { secret: 'not-for-replay' })
  browser.consent.marketingEvent('PendingMarketing', { secret: 'not-for-replay' })
  browser.consent.pageview({ path: '/old-pending?secret=one' })
  browser.consent.pageview({ path: '/current/?secret=two#private', title: 'Current page' })
  assertDenied(browser)
  browser.click('[data-bf-accept]')
  assert.deepEqual(pageviews(browser), [['event', 'page_view', {
    send_to: 'G-DVYDV8VK98',
    page_path: '/current', page_location: browser.location.origin + '/current', page_title: 'Current page'
  }]])
  assert.deepEqual(calls(browser, 'gtag').filter(entry => entry[0] === 'event').map(entry => entry[1]), ['page_view'])
  assert.deepEqual(calls(browser, 'fbq').filter(entry => entry[0] === 'track'), [['track', 'PageView']])
  assert.deepEqual(calls(browser, 'va'), [['pageview', { path: '/current', route: '/current' }]])
})

test('manual pageviews are deduplicated per current clean path and omit query strings and fragments', () => {
  const browser = runtime({ record: record(true, true), pathname: '/flowers/' })
  browser.consent.pageview({ path: '/flowers?email=private#gift' })
  browser.consent.pageview({ path: '/flowers///?utm_source=ad#checkout' })
  browser.consent.pageview({ path: '/product/roses///?email=private#recipient', title: 'Roses' })
  browser.consent.pageview({ path: '/product/roses?different=secret', title: 'Duplicate' })
  browser.consent.pageview({ path: '/?token=secret#private', title: 'Home' })
  browser.consent.pageview({ path: '///?other=secret' })
  assert.deepEqual(pageviews(browser), [
    ['event', 'page_view', { send_to: 'G-DVYDV8VK98', page_path: '/flowers', page_location: browser.location.origin + '/flowers', page_title: 'Bloomfield Flowers' }],
    ['event', 'page_view', { send_to: 'G-DVYDV8VK98', page_path: '/product/roses', page_location: browser.location.origin + '/product/roses', page_title: 'Roses' }],
    ['event', 'page_view', { send_to: 'G-DVYDV8VK98', page_path: '/', page_location: browser.location.origin + '/', page_title: 'Home' }]
  ])
  assert.deepEqual(calls(browser, 'va'), [
    ['pageview', { path: '/flowers', route: '/flowers' }],
    ['pageview', { path: '/product/roses', route: '/product/[id]' }],
    ['pageview', { path: '/', route: '/' }]
  ])
  assert.equal(calls(browser, 'fbq').filter(entry => entry[1] === 'PageView').length, 3)
})

test('each category emits its current page once when granted later', () => {
  const browser = runtime({ record: record(true, false), pathname: '/flowers/' })
  browser.consent.pageview({ path: '/flowers?private=yes' })
  browser.choose(true, true)
  browser.consent.pageview({ path: '/flowers/#private' })
  assert.equal(pageviews(browser).length, 1)
  assert.equal(calls(browser, 'va').length, 1)
  assert.equal(calls(browser, 'fbq').filter(entry => entry[1] === 'PageView').length, 1)
  assertCategories(browser, true, true)
})

for (const [label, analytics, marketing] of [
  ['rejected', false, false], ['analytics only', true, false],
  ['marketing only', false, true], ['all allowed', true, true]
]) {
  test(`custom events respect category gating when ${label}`, () => {
    const browser = runtime({ record: record(analytics, marketing) })
    browser.consent.event('add_to_cart', { currency: 'NGN', value: 25000 })
    browser.consent.marketingEvent('AddToCart', { currency: 'NGN', value: 25000 })
    assert.deepEqual(calls(browser, 'gtag').filter(entry => entry[1] === 'add_to_cart'), analytics
      ? [['event', 'add_to_cart', { send_to: 'G-DVYDV8VK98', currency: 'NGN', value: 25000 }]] : [])
    assert.deepEqual(calls(browser, 'fbq').filter(entry => entry[1] === 'AddToCart'), marketing
      ? [['track', 'AddToCart', { currency: 'NGN', value: 25000 }]] : [])
    browser.consent.event('analytics_without_properties')
    browser.consent.marketingEvent('MarketingWithoutProperties')
    assert.deepEqual(calls(browser, 'gtag').filter(entry => entry[1] === 'analytics_without_properties'), analytics
      ? [['event', 'analytics_without_properties', { send_to: 'G-DVYDV8VK98' }]] : [])
    assert.deepEqual(calls(browser, 'fbq').filter(entry => entry[1] === 'MarketingWithoutProperties'), marketing
      ? [['track', 'MarketingWithoutProperties', {}]] : [])
    assertCategories(browser, analytics, marketing)
  })
}

test('cross-tab withdrawal immediately disables choice and tracker wrappers, reloads, and preserves unrelated storage', () => {
  const unrelated = { cart: '["roses"]', checkout: '{"city":"Lagos"}', theme: 'dark' }
  const browser = runtime({ record: record(true, true), storage: unrelated })
  const before = Object.fromEntries(['gtag', 'clarity', 'va', 'fbq'].map(name => [name, calls(browser, name)]))
  const withdrawn = JSON.stringify(record(false, false))
  browser.crossTab(withdrawn)
  assert.equal(browser.consent.allows('analytics'), false)
  assert.equal(browser.consent.allows('marketing'), false)
  assert.equal(browser.reloads, 1)
  browser.consent.event('after_withdrawal')
  browser.consent.marketingEvent('AfterWithdrawal')
  browser.consent.pageview({ path: '/must-not-track' })
  browser.window.gtag('event', 'direct_after_withdrawal')
  browser.window.clarity('event', 'direct_after_withdrawal')
  browser.window.va('event', { name: 'direct_after_withdrawal' })
  browser.window.fbq('track', 'DirectAfterWithdrawal')
  for (const name of Object.keys(before)) assert.deepEqual(calls(browser, name), before[name])
  assert.equal(browser.storage.get(storageKey), withdrawn)
  for (const [key, value] of Object.entries(unrelated)) assert.equal(browser.storage.get(key), value)
  assert.deepEqual(browser.storageWrites, [[storageKey + '-check', '1']])
  assert.deepEqual(browser.storageRemovals, [storageKey + '-check'])
  assert.deepEqual(browser.storageClears, [])
})

test('cross-tab removal, invalidation, expiration, and clear notifications revoke consent', async context => {
  for (const [label, value, key] of [
    ['removed', null, storageKey],
    ['malformed', '{broken', storageKey],
    ['expired', JSON.stringify(record(true, true, now - lifetime)), storageKey],
    ['storage cleared', null, null]
  ]) {
    await context.test(label, () => {
      const browser = runtime({ record: record(true, true) })
      browser.crossTab(value, key)
      assert.equal(browser.consent.allows('analytics'), false)
      assert.equal(browser.consent.allows('marketing'), false)
      assert.equal(browser.reloads, 1)
    })
  }
})

test('cross-tab updates ignore unrelated keys and start newly granted categories once', () => {
  const browser = runtime()
  browser.crossTab('changed', 'cart')
  assertDenied(browser)
  browser.crossTab(JSON.stringify(record(true, false)))
  assertCategories(browser, true, false)
  browser.crossTab(JSON.stringify(record(true, false)))
  assert.equal(pageviews(browser).length, 1)
  browser.crossTab(JSON.stringify(record(true, true)))
  assertCategories(browser, true, true)
  assert.equal(pageviews(browser).length, 1)
  assert.equal(calls(browser, 'fbq').filter(entry => entry[1] === 'PageView').length, 1)
  assert.equal(browser.reloads, 0)
  assert.deepEqual(browser.storageWrites, Array.from({ length: 3 }, () => [storageKey + '-check', '1']))
})

// _gcl_* are Google Ads click cookies, so they belong to Marketing.
const analyticsCookies = ['_ga', '_ga_DVYDV8VK98', '_gid', '_gat', '_gat_gtag_test', '_clck', '_clsk']
const marketingCookies = ['_fbp', '_fbc', '_gcl_au']
const essentialCookies = ['cart', 'basket', 'checkout', 'session', 'bloomfield-cart', '_garden', '_fbp_custom', '_clck_custom']
const allCookies = Object.fromEntries([...analyticsCookies, ...marketingCookies, ...essentialCookies].map(name => [name, 'keep-value']))

function assertCookieCleanup(browser, removedNames) {
  const removed = new Set(removedNames)
  const actualNames = browser.cookieWrites.map(value => value.split('=')[0])
  assert.deepEqual([...new Set(actualNames)].sort(), [...removed].sort())
  for (const name of Object.keys(allCookies)) assert.equal(browser.cookies.has(name), !removed.has(name), name)
  for (const name of removed) {
    const writes = browser.cookieWrites.filter(value => value.startsWith(name + '='))
    assert.deepEqual(writes, [
      `${name}=; Max-Age=0; path=/; SameSite=Lax`,
      `${name}=; Max-Age=0; path=/; SameSite=Lax; domain=shop.bloomfieldflowers.com`,
      `${name}=; Max-Age=0; path=/; SameSite=Lax; domain=.shop.bloomfieldflowers.com`,
      `${name}=; Max-Age=0; path=/; SameSite=Lax; domain=.bloomfieldflowers.com`
    ])
  }
}

for (const [label, analytics, marketing] of [
  ['missing', null, null], ['rejected', false, false], ['analytics only', true, false],
  ['marketing only', false, true], ['all allowed', true, true]
]) {
  test(`startup cookie cleanup with ${label} consent touches only denied optional categories`, () => {
    const options = { cookies: allCookies }
    if (analytics !== null) options.record = record(analytics, marketing)
    const browser = runtime(options)
    assertCookieCleanup(browser, [...(!analytics ? analyticsCookies : []), ...(!marketing ? marketingCookies : [])])
  })
}

for (const [label, analytics, marketing] of [
  ['analytics', false, true], ['marketing', true, false], ['both', false, false]
]) {
  test(`cross-tab withdrawal of ${label} cleans only withdrawn categories and preserves cart cookies`, () => {
    const browser = runtime({ record: record(true, true), cookies: allCookies, storage: { cart: '["roses"]' } })
    browser.crossTab(JSON.stringify(record(analytics, marketing)))
    assert.equal(browser.consent.allows('analytics'), analytics)
    assert.equal(browser.consent.allows('marketing'), marketing)
    assert.equal(browser.reloads, 1)
    assertCookieCleanup(browser, [...(!analytics ? analyticsCookies : []), ...(!marketing ? marketingCookies : [])])
    assert.equal(browser.storage.get('cart'), '["roses"]')
  })
}

test('same-tab withdrawal updates stored choice, cleans optional cookies, and reloads without clearing the cart', () => {
  const browser = runtime({ record: record(true, true), cookies: allCookies, storage: { cart: '["roses"]' } })
  browser.choose(false, false)
  assert.equal(browser.consent.allows('analytics'), false)
  assert.equal(browser.consent.allows('marketing'), false)
  assert.deepEqual(JSON.parse(browser.storage.get(storageKey)), record(false, false))
  assert.equal(browser.reloads, 1)
  assertCookieCleanup(browser, [...analyticsCookies, ...marketingCookies])
  assert.equal(browser.storage.get('cart'), '["roses"]')
  assert.deepEqual(browser.storageRemovals, [storageKey + '-check'])
  assert.deepEqual(browser.storageClears, [])
})

test('deferred DOM mounting does not track before consent and mounts controls once', () => {
  const browser = runtime({ readyState: 'loading' })
  assertDenied(browser)
  assert.equal(browser.mounted.length, 0)
  browser.document.dispatch('DOMContentLoaded')
  browser.document.dispatch('DOMContentLoaded')
  assert.equal(browser.mounted.length, 1)
  browser.consent.openSettings()
  assert.equal(browser.mounted[0].querySelector('dialog').open, true)
  browser.choose(true, false)
  assertCategories(browser, true, false)
  assert.equal(browser.mounted[0].querySelector('dialog').open, false)
  assert.equal(pageviews(browser).length, 1)
})

test('Google Ads conversions need Marketing consent and a configured label', () => {
  const denied = runtime()
  denied.consent.adsConversion('purchase', { value: 25000, currency: 'NGN', transaction_id: 'BF_1' })
  assertDenied(denied)

  const analyticsOnly = runtime({ record: record(true, false) })
  analyticsOnly.consent.adsConversion('purchase', { value: 25000, currency: 'NGN', transaction_id: 'BF_1' })
  assert.equal(calls(analyticsOnly, 'gtag').some(entry => entry[1] === 'conversion'), false)

  // Labels ship empty until copied from Google Ads, so even with Marketing consent nothing is sent yet.
  const all = runtime({ record: record(true, true) })
  for (const name of ['purchase', 'whatsapp', 'phone', 'unknown', 'toString']) all.consent.adsConversion(name, { value: 1 })
  assert.equal(calls(all, 'gtag').some(entry => entry[1] === 'conversion'), false)

  // With a label configured, the documented event snippet shape is sent to the Ads tag.
  const labelled = runtime({ record: record(false, true), sourceTransform: code => code.replace("purchase: ''", "purchase: 'TESTLABEL'") })
  labelled.consent.adsConversion('purchase', { value: 25000, currency: 'NGN', transaction_id: 'BF_1' })
  assert.deepEqual(calls(labelled, 'gtag').filter(entry => entry[0] === 'event'), [
    ['event', 'conversion', { send_to: 'AW-18613583436/TESTLABEL', value: 25000, currency: 'NGN', transaction_id: 'BF_1' }]
  ])
})
