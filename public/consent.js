(function () {
  'use strict'
  if (window.BloomfieldConsent) return
  var storageKey = 'bloomfield-cookie-consent-v1'
  var lifetime = 180 * 24 * 60 * 60 * 1000
  var choice = readChoice()
  var started = { analytics: false, marketing: false }
  var lastAnalyticsPath = null
  var lastMarketingPath = null
  var currentPage = { path: location.pathname, title: document.title }
  var root
  // Google Ads (Marketing category). Conversions are sent as named events to the Ads tag; in Google Ads each
  // conversion action's "Event" is set to the matching custom event name (purchase / whatsapp_click /
  // phone_click). If an action uses a classic label instead, put it here and the labelled form is sent instead.
  var GOOGLE_ADS_ID = 'AW-18613583436'
  var GOOGLE_ADS_EVENTS = { purchase: 'purchase', whatsapp: 'whatsapp_click', phone: 'phone_click' }
  var GOOGLE_ADS_LABELS = { purchase: '', whatsapp: '', phone: '' }
  var googleReady = false

  // Raw pushes (not window.gtag, which is analytics-only) so Google Ads can run with Marketing consent even
  // when Analytics is declined. Nothing Google-related exists until a category is granted; the first grant
  // creates the queue with consent mode defaulted to denied, then each category updates only its own signals.
  function gtagRaw() { window.dataLayer.push(arguments) }
  function googleInit() {
    if (googleReady) return
    googleReady = true
    window.dataLayer = window.dataLayer || []
    gtagRaw('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
    gtagRaw('js', new Date())
  }
  function loadGoogleTag(id) {
    script('https://www.googletagmanager.com/gtag/js?id=' + id)
  }

  function parseChoice(value) {
    try {
      var parsed = JSON.parse(value)
      if (!parsed || parsed.version !== 1 || typeof parsed.analytics !== 'boolean' ||
        typeof parsed.marketing !== 'boolean' || !Number.isFinite(parsed.updatedAt) ||
        parsed.updatedAt > Date.now() || Date.now() - parsed.updatedAt >= lifetime) return null
      return parsed
    } catch (_) { return null }
  }

  function readChoice() {
    try {
      var saved = parseChoice(localStorage.getItem(storageKey))
      if (saved && (saved.analytics || saved.marketing)) {
        localStorage.setItem(storageKey + '-check', '1')
        localStorage.removeItem(storageKey + '-check')
      }
      return saved
    } catch (_) { return null }
  }

  function allows(category) {
    return Boolean(choice && choice[category] === true && (category === 'analytics' || category === 'marketing'))
  }

  function script(source, attributes) {
    var element = document.createElement('script')
    element.src = source
    element.async = true
    Object.keys(attributes || {}).forEach(function (key) { element.setAttribute(key, attributes[key]) })
    element.setAttribute('data-bf-optional', '')
    document.head.appendChild(element)
  }

  function startAnalytics() {
    if (!allows('analytics') || started.analytics) return
    started.analytics = true
    googleInit()
    window.gtag = function () { if (allows('analytics')) window.dataLayer.push(arguments) }
    gtagRaw('consent', 'update', { analytics_storage: 'granted' })
    loadGoogleTag('G-DVYDV8VK98')
    window.gtag('config', 'G-DVYDV8VK98', { send_page_view: false, currency: 'NGN', allow_google_signals: false, allow_ad_personalization_signals: false })
    window.clarity = function () {
      if (allows('analytics')) (window.clarity.q = window.clarity.q || []).push(arguments)
    }
    window.clarity('consentv2', { analytics_Storage: 'granted', ad_Storage: 'denied' })
    script('https://www.clarity.ms/tag/z0djfw94yh')
    window.va = function () {
      if (allows('analytics')) (window.vaq = window.vaq || []).push(Array.prototype.slice.call(arguments))
    }
    script('/_vercel/insights/script.js', { 'data-disable-auto-track': '1' })
  }

  function startMarketing() {
    if (!allows('marketing') || started.marketing) return
    started.marketing = true
    var pixel = function () {
      if (!allows('marketing')) return
      if (pixel.callMethod) pixel.callMethod.apply(pixel, arguments)
      else pixel.queue.push(arguments)
    }
    pixel.queue = []
    pixel.push = pixel
    pixel.loaded = true
    pixel.version = '2.0'
    window.fbq = window._fbq = pixel
    pixel('consent', 'grant')
    pixel('init', '1355020789892085')
    script('https://connect.facebook.net/en_US/fbevents.js')
    // Google Ads conversion measurement only; ad personalisation (remarketing) stays off.
    googleInit()
    gtagRaw('consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted' })
    loadGoogleTag(GOOGLE_ADS_ID)
    gtagRaw('config', GOOGLE_ADS_ID)
  }

  function cleanPath(value) {
    return String(value || '/').split(/[?#]/)[0].replace(/\/+$/, '') || '/'
  }

  function pageview(page) {
    if (page) currentPage = { path: cleanPath(page.path), title: page.title || document.title }
    var path = cleanPath(currentPage.path)
    if (allows('analytics') && lastAnalyticsPath !== path) {
      lastAnalyticsPath = path
      window.gtag('event', 'page_view', { send_to: 'G-DVYDV8VK98', page_path: path, page_location: location.origin + path, page_title: currentPage.title })
      window.va('pageview', { path: path, route: path.indexOf('/product/') === 0 ? '/product/[id]' : path })
    }
    if (allows('marketing') && lastMarketingPath !== path) {
      lastMarketingPath = path
      window.fbq('track', 'PageView')
    }
  }

  function event(name, properties) {
    // Addressed to Google Analytics only: an event without send_to would also reach the Google Ads tag and
    // double-count purchases there.
    if (allows('analytics') && typeof window.gtag === 'function') {
      var params = { send_to: 'G-DVYDV8VK98' }
      Object.keys(properties || {}).forEach(function (key) { params[key] = properties[key] })
      window.gtag('event', name, params)
    }
  }

  function adsConversion(name, properties) {
    var eventName = GOOGLE_ADS_EVENTS[name]
    if (!eventName || !allows('marketing') || !started.marketing) return
    var label = GOOGLE_ADS_LABELS[name]
    var params = { send_to: label ? GOOGLE_ADS_ID + '/' + label : GOOGLE_ADS_ID }
    Object.keys(properties || {}).forEach(function (key) { params[key] = properties[key] })
    gtagRaw('event', label ? 'conversion' : eventName, params)
  }

  function marketingEvent(name, properties) {
    if (allows('marketing') && typeof window.fbq === 'function') window.fbq('track', name, properties || {})
  }

  function clearOptionalCookies(analytics, marketing) {
    var names = document.cookie.split(';').map(function (entry) { return entry.trim().split('=')[0] })
    var parts = location.hostname.split('.')
    var domains = ['', location.hostname]
    while (parts.length > 1) { domains.push('.' + parts.join('.')); parts.shift() }
    names.filter(function (name) {
      return (analytics && /^(_ga(?:_|$)|_gid$|_gat|_clck$|_clsk$)/.test(name)) ||
        (marketing && /^(_fbp$|_fbc$|_gcl_)/.test(name))
    }).forEach(function (name) {
      domains.forEach(function (domain) {
        document.cookie = name + '=; Max-Age=0; path=/; SameSite=Lax' + (domain ? '; domain=' + domain : '')
      })
    })
  }

  function refreshUi() {
    if (!root) return
    root.querySelector('[data-bf-banner]').hidden = Boolean(choice)
    root.querySelector('[data-bf-settings]').hidden = !choice
    root.querySelector('[name="bf-analytics"]').checked = allows('analytics')
    root.querySelector('[name="bf-marketing"]').checked = allows('marketing')
  }

  function setChoice(analytics, marketing) {
    var failed = false
    var next = { version: 1, analytics: analytics === true, marketing: marketing === true, updatedAt: Date.now() }
    try { localStorage.setItem(storageKey, JSON.stringify(next)) } catch (_) {
      failed = true
      next.analytics = false
      next.marketing = false
      try { localStorage.removeItem(storageKey) } catch (_) {}
    }
    var revoked = (started.analytics && !next.analytics) || (started.marketing && !next.marketing)
    choice = next
    if (revoked) {
      clearOptionalCookies(!next.analytics, !next.marketing)
      location.reload()
      return
    }
    startAnalytics()
    startMarketing()
    pageview()
    var dialog = root && root.querySelector('dialog')
    if (dialog && dialog.hasAttribute('open')) {
      if (typeof dialog.close === 'function') dialog.close()
      else dialog.removeAttribute('open')
    }
    refreshUi()
    if (root) {
      root.querySelector('[data-bf-storage-warning]').hidden = !failed
      if (failed) openSettings()
    }
  }

  function openSettings() {
    if (!root) return
    refreshUi()
    var dialog = root.querySelector('dialog')
    if (typeof dialog.showModal === 'function') dialog.showModal()
    else dialog.setAttribute('open', '')
  }

  function mount() {
    root = document.createElement('div')
    root.className = 'bf-consent'
    root.innerHTML = '<section class="bf-cookie-banner" data-bf-banner role="region" aria-labelledby="bf-cookie-title">' +
      '<div><p class="bf-cookie-eyebrow">Your privacy, your choice</p><h2 id="bf-cookie-title">A little choice about cookies</h2>' +
      '<p>We keep your basket working with essential storage. With your permission, analytics help us improve the site, and marketing cookies help us understand our ads. You can shop without accepting either.</p>' +
      '<a href="/privacy">Read our privacy policy</a></div><div class="bf-cookie-actions">' +
      '<button type="button" class="bf-cookie-button" data-bf-reject>Reject optional</button>' +
      '<button type="button" class="bf-cookie-button" data-bf-customise>Choose cookies</button>' +
      '<button type="button" class="bf-cookie-button bf-cookie-button-primary" data-bf-accept>Accept all</button></div></section>' +
      '<button type="button" class="bf-cookie-settings" data-bf-settings hidden>Cookie settings</button>' +
      '<dialog class="bf-cookie-dialog" aria-labelledby="bf-cookie-dialog-title"><h2 id="bf-cookie-dialog-title">Your cookie choices</h2>' +
      '<p>Optional cookies stay off unless you choose them. Change your mind any time using Cookie settings.</p>' +
      '<div class="bf-cookie-option"><strong>Essential storage</strong><span>Always on. Keeps your basket, checkout details and privacy choice working.</span></div>' +
      '<label class="bf-cookie-option"><span><strong>Analytics</strong><span>Google Analytics, Microsoft Clarity and Vercel Analytics help us understand site use.</span></span><input name="bf-analytics" type="checkbox"></label>' +
      '<label class="bf-cookie-option"><span><strong>Marketing</strong><span>Meta Pixel and Google Ads help us measure our advertising and understand visits from our ads.</span></span><input name="bf-marketing" type="checkbox"></label>' +
      '<p>We remember your choice for up to 180 days where browser storage is available. If a choice cannot be saved, optional tracking stays off. Turning optional tracking off refreshes the page to stop loaded trackers, without clearing your basket.</p>' +
      '<p data-bf-storage-warning hidden role="status">Your browser could not save this choice. Optional tracking remains off. You can still shop without it.</p>' +
      '<div class="bf-cookie-actions"><button type="button" class="bf-cookie-button" data-bf-close>Cancel</button>' +
      '<button type="button" class="bf-cookie-button bf-cookie-button-primary" data-bf-save>Save choices</button></div></dialog>'
    document.body.appendChild(root)
    root.querySelector('[data-bf-reject]').addEventListener('click', function () { setChoice(false, false) })
    root.querySelector('[data-bf-accept]').addEventListener('click', function () { setChoice(true, true) })
    root.querySelector('[data-bf-customise]').addEventListener('click', openSettings)
    root.querySelector('[data-bf-settings]').addEventListener('click', openSettings)
    root.querySelector('[data-bf-close]').addEventListener('click', function () {
      var dialog = root.querySelector('dialog')
      if (typeof dialog.close === 'function') dialog.close()
      else dialog.removeAttribute('open')
    })
    root.querySelector('[data-bf-save]').addEventListener('click', function () {
      setChoice(root.querySelector('[name="bf-analytics"]').checked, root.querySelector('[name="bf-marketing"]').checked)
    })
    refreshUi()
    pageview()
  }

  window.BloomfieldConsent = { allows: allows, pageview: pageview, event: event, marketingEvent: marketingEvent, adsConversion: adsConversion, openSettings: openSettings }
  window.addEventListener('storage', function (event) {
    if (event.key !== storageKey && event.key !== null) return
    var updated = readChoice()
    var revoked = (started.analytics && !updated?.analytics) || (started.marketing && !updated?.marketing)
    choice = updated
    if (revoked) { clearOptionalCookies(!updated?.analytics, !updated?.marketing); location.reload(); return }
    startAnalytics()
    startMarketing()
    pageview()
    refreshUi()
  })
  if (!choice || !choice.analytics || !choice.marketing) clearOptionalCookies(!choice?.analytics, !choice?.marketing)
  startAnalytics()
  startMarketing()
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true })
  else mount()
})()
