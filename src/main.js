import './style.css'
import { products, parsePriceValue, priceBounds, productPriceValue, isProductAvailable } from './catalog.js'
import { deliveryAreaSuggestions, isPhSameDayDelivery, lookupDeliveryFee } from './delivery-zones.js'
import { returnedPaymentState } from './payment-status.js'
function trackPageView(route) {
  const clean = String(route || 'home').split('?')[0].replace(/\/+$/, '') || 'home'
  const path = clean === 'home' ? '/' : `/${clean}`
  window.BloomfieldConsent?.pageview({ path, title: document.title })
}

const SITE_URL = 'https://bloomfieldflowers.ng'
const primaryLogo = '/images/bff logo-p.webp'
const instagramHandle = 'bff_florals'
const instagramUrl = 'https://www.instagram.com/bff_florals/'
const tiktokHandle = 'bloomfieldflowers_'
const tiktokUrl = 'https://www.tiktok.com/@bloomfieldflowers_'
const xHandle = 'Bloomflowers_ng'
const xUrl = 'https://x.com/Bloomflowers_ng'
const emailAddress = 'houseofbloomfield@gmail.com'
const phoneNumber = '+234 701 120 3325'
const whatsappUrl = 'https://wa.me/2347011203325'
// The old Instagram (@bloomfieldflowers_) is suspended; the new page is @bff_florals.
// instagramFollow: show "follow us" links to the new page (footer, contact, follow sections, terms).
// instagramActive: Instagram as an ORDER channel ("DM us on Instagram" buttons, product "view on Instagram"
// links, which point at old-account posts, and the homepage feed, which needs a token for the new account).
// While instagramActive is false those all point to WhatsApp instead.
const instagramFollow = true
const instagramActive = false
const contactVia = instagramActive ? '${contactVia}' : 'WhatsApp'
const whatsappMessageUrl = (text) => `${whatsappUrl}?text=${encodeURIComponent(text)}`
const businessHours = 'Open 24 hours'
const igIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4.5"/><circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" stroke="none"/></svg>`
const waIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/></svg>`
const tiktokIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.59 2.59 0 0 1-2.59-2.59 2.6 2.6 0 0 1 3.37-2.48V9.66a5.73 5.73 0 0 0-.78-.05A5.67 5.67 0 0 0 4.2 15.28 5.67 5.67 0 0 0 9.87 21a5.67 5.67 0 0 0 5.67-5.67V9.01a7.33 7.33 0 0 0 4.28 1.37V7.29a4.28 4.28 0 0 1-3.22-1.47z"/></svg>`
const xIcon = `<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64z"/></svg>`
const socialFollowButtons = () => `${instagramFollow ? `<a class="social-btn" href="${instagramUrl}" target="_blank" rel="noreferrer">${igIcon} Instagram @${instagramHandle}</a>
              ` : ''}<a class="social-btn" href="${tiktokUrl}" target="_blank" rel="noreferrer">${tiktokIcon} TikTok @${tiktokHandle}</a>
              <a class="social-btn" href="${xUrl}" target="_blank" rel="noreferrer">${xIcon} X @${xHandle}</a>`
const emailIcon = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 01-2.06 0L2 7"/></svg>`
const deliveryCities = ['Lagos', 'Abuja', 'Port Harcourt']
const serviceCitiesText = 'Lagos, Abuja, and Port Harcourt'
const serviceCitiesShortText = 'Lagos · Abuja · Port Harcourt'
const promoTickerItems = [
  '💐 Premium bouquets for every occasion',
  '🌿 Fresh flowers, beautifully arranged',
  '🎁 Same-day delivery in Lagos · Abuja · Port Harcourt',
  '🌺 Birthdays · Anniversaries · Celebrations · Romance',
  '✨ Custom bouquets tailored to your moment',
  '📸 Follow us on Instagram @bff_florals',
  '🌸 Gift wrapping included on every order',
  `📩 Questions? We respond quickly on ${instagramActive ? 'WhatsApp & Instagram' : 'WhatsApp'}`,
]
let appliedDiscount = null
// Business hours: Mon–Sat 9am–7pm, Sun 12pm–5pm
// Delivery slots: 1hr after opening, 1hr before closing
const WEEKDAY_SLOT_START = 10  // 10 AM
const WEEKDAY_SLOT_END = 18    // 6 PM
const SUNDAY_SLOT_START = 13   // 1 PM
const SUNDAY_SLOT_END = 16     // 4 PM
const dmPrefill = encodeURIComponent('Hello Bloomfield Flowers. I would like to place an order. We will respond to process your order and confirm flower availability. Thanks for your patronage.')
const customOrderPrefill = encodeURIComponent('Hello Bloomfield Flowers. I would like to request a custom bouquet. We will respond to process your order and confirm flower availability. Thanks for your patronage.')

function esc(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
}

function cityOptions(selected = '') {
  return deliveryCities.map((city) => `<option value="${city}"${selected === city ? ' selected' : ''}>${city}</option>`).join('')
}

// Seasonal campaign for the top ticker and the on-page banner. Times are Nigeria time (WAT, +01:00). The discount
// itself lives in the Supabase discount_codes table. Add ?promo=teaser, ?promo=live or ?promo=off to any URL to preview.
const promoCampaign = {
  name: 'Black Friday Week',
  code: 'BFFRIDAY',
  teaserFrom: '2026-11-16T00:00:00+01:00',
  startsAt: '2026-11-20T00:00:00+01:00',
  endsAt: '2026-11-27T12:00:00+01:00',
  endsLabel: 'Friday 27 November at 12 noon',
  teaser: [
    '🖤 Black Friday Week starts Friday 20 November',
    '✨ 5% off every order + free delivery above ₦250,000',
    '⏳ One week only · Ends Black Friday at 12 noon',
  ],
  live: [
    '🖤 Black Friday Week · Use code <strong>BFFRIDAY</strong> for 5% off any order',
    '🚚 Free delivery on orders above ₦250,000 · Code <strong>BFFRIDAY</strong>',
    '⏳ Ends Friday 27 November at 12 noon · Order early',
  ],
}

function promoCampaignPhase() {
  let override = new URLSearchParams(location.search).get('promo')
  try {
    if (override) sessionStorage.setItem('bloomfield-promo-preview', override)
    else override = sessionStorage.getItem('bloomfield-promo-preview')
  } catch { /* storage unavailable */ }
  if (override === 'teaser' || override === 'live') return override
  const now = Date.now()
  // Vercel preview links show the live campaign by default so it can be reviewed before launch (?promo=off hides it)
  if (!override && location.hostname.endsWith('.vercel.app') && now < Date.parse(promoCampaign.endsAt)) return 'live'
  if (now >= Date.parse(promoCampaign.startsAt) && now < Date.parse(promoCampaign.endsAt)) return 'live'
  if (now >= Date.parse(promoCampaign.teaserFrom) && now < Date.parse(promoCampaign.startsAt)) return 'teaser'
  return null
}

function promoBanner(variant = 'home') {
  const phase = promoCampaignPhase()
  if (!phase) return ''
  const live = phase === 'live'
  return `
    <section class="bf-banner bf-banner-${variant}" aria-label="${promoCampaign.name} offer">
      <div class="container bf-banner-inner">
        <div class="bf-banner-photo">
          <img src="/images/products/century-of-roses/century-of-roses-02.webp" alt="Red roses in a black wrap" loading="${variant === 'home' ? 'eager' : 'lazy'}" decoding="async">
        </div>
        <div class="bf-banner-copy">
          <p class="bf-banner-kicker">${live ? 'On now · Until Friday 27 November, 12 noon' : 'Starts Friday 20 November'}</p>
          <h2>Black Friday <span>Week</span></h2>
          <p class="bf-banner-offer"><strong>5% off</strong> every order <span class="bf-plus">+</span> <strong>free delivery</strong> on orders above ₦250,000</p>
          ${live
            ? `<button type="button" class="bf-code" data-copy-code="${promoCampaign.code}">Use code <strong>${promoCampaign.code}</strong><span data-copy-label>Tap to copy</span></button>`
            : '<p class="bf-banner-note">Save your favourites now. The code goes live on Friday 20 November.</p>'}
          <p class="bf-banner-ends">One week only. Ends ${promoCampaign.endsLabel}, so order early.</p>
          ${variant === 'home' ? '<a class="btn bf-btn" href="/shop">Shop the sale</a>' : ''}
        </div>
      </div>
    </section>
  `
}

// Festive season: a festive ticker and a festive card on the home and shop pages. No discount, just the season.
// It switches itself on and off by date (Nigeria time). A paid campaign above (promoCampaign) always wins.
// Add ?season=christmas, ?season=newyear or ?season=off to any URL to preview.
// Delivery days confirmed by Chizzy on 13 Dec 2026: 24, 25 and 31 December and 1 January.
const festiveSeason = {
  christmas: {
    from: '2026-12-01T00:00:00+01:00',
    until: '2026-12-26T00:00:00+01:00',
    label: 'Christmas',
    kicker: `Christmas delivery · ${serviceCitiesShortText}`,
    title: 'Still looking for a <span>Christmas</span> gift?',
    body: 'Skip the guesswork. Send a bouquet they will photograph, post and remember long after the wrapping paper is gone.',
    chips: ['🎄 Delivering 24 &amp; 25 December', '🥂 31 December &amp; 1 January too', '💌 Add a card message at checkout'],
    cta: 'Shop Christmas bouquets',
    secondary: { label: 'Red &amp; white for Christmas', href: '/product/scarlet-and-snow' },
    image: '/images/scarlet_and_snow.webp',
    alt: 'Scarlet and Snow: a large bouquet of red and white roses with gypsophila',
    ticker: [
      '🎄 Merry Christmas from all of us at Bloomfield Flowers',
      '✨ Season&#39;s greetings to you and yours',
      `🎄 Christmas flowers delivered in ${serviceCitiesShortText}`,
      '🎁 We deliver on Christmas Eve &amp; Christmas Day',
      '❤️ Still looking for a Christmas gift? Say it with flowers',
      '✨ Same-day delivery for confirmed orders placed before 2pm',
      '🥂 Delivering on New Year&#39;s Eve &amp; New Year&#39;s Day too',
      '💌 Add a card message to any bouquet at checkout',
    ],
  },
  newyear: {
    from: '2026-12-26T00:00:00+01:00',
    until: '2027-01-02T00:00:00+01:00',
    label: 'New Year',
    kicker: `New Year delivery · ${serviceCitiesShortText}`,
    title: 'Start <span>their</span> new year with flowers',
    body: 'Ring in 2027 with a bouquet for the people who made this year special.',
    chips: ['🥂 Delivering 31 December &amp; 1 January', '💌 Add a card message at checkout', '🎁 Gift-ready wrapping on every order'],
    cta: 'Shop New Year bouquets',
    secondary: { label: 'See our grandest bouquets', href: '/product/spray-roses-large-150' },
    image: '/images/products/queen-of-hearts/queen-of-hearts-03.webp',
    alt: 'Queen of Hearts: red roses and burgundy chrysanthemums in a black wrap',
    ticker: [
      '🥂 Happy New Year from Bloomfield Flowers',
      '✨ Season&#39;s greetings to you and yours',
      `✨ New Year flowers delivered in ${serviceCitiesShortText}`,
      '🎆 We deliver on New Year&#39;s Eve &amp; New Year&#39;s Day',
      '💐 Start someone&#39;s year with flowers',
      '✨ Same-day delivery for confirmed orders placed before 2pm',
      '💌 Add a card message to any bouquet at checkout',
    ],
  },
}

function festivePhase() {
  let override = new URLSearchParams(location.search).get('season')
  try {
    if (override) sessionStorage.setItem('bloomfield-season-preview', override)
    else override = sessionStorage.getItem('bloomfield-season-preview')
  } catch { /* storage unavailable */ }
  if (override === 'off') return null
  if (override && festiveSeason[override]) return override
  const now = Date.now()
  return Object.keys(festiveSeason).find((key) => now >= Date.parse(festiveSeason[key].from) && now < Date.parse(festiveSeason[key].until)) || null
}

function festiveBanner(variant = 'home') {
  if (promoCampaignPhase()) return ''
  const phase = festivePhase()
  if (!phase) return ''
  const season = festiveSeason[phase]
  const sparkles = Array.from({ length: 7 }, (_, i) => `<span class="festive-sparkle festive-sparkle-${i + 1}"></span>`).join('')
  return `
    <section class="festive-banner festive-banner-${variant} festive-${phase}"${variant === 'home' ? ' id="festive-card"' : ''} aria-label="${season.label} delivery">
      <div class="container festive-banner-inner">
        <div class="festive-banner-photo">
          <img src="${season.image}" alt="${season.alt}" loading="${variant === 'home' ? 'eager' : 'lazy'}" decoding="async">
        </div>
        <div class="festive-banner-copy">
          <div class="festive-sparkles" aria-hidden="true">${sparkles}</div>
          <p class="festive-kicker">${season.kicker}</p>
          <h2>${season.title}</h2>
          ${variant === 'home' ? `<p class="festive-body">${season.body}</p>` : ''}
          <ul class="festive-chips">${season.chips.map((chip) => `<li>${chip}</li>`).join('')}</ul>
          <div class="festive-actions">
            ${variant === 'home' ? `<a class="btn festive-btn" href="/shop">${season.cta}</a>` : ''}
            <a class="festive-link" href="${season.secondary.href}">${season.secondary.label} →</a>
          </div>
          ${variant === 'home' ? '<p class="festive-note">Same-day delivery for confirmed orders placed before 2pm.</p>' : ''}
        </div>
      </div>
    </section>
  `
}

function festiveHeroPill() {
  if (promoCampaignPhase()) return ''
  const phase = festivePhase()
  if (!phase) return ''
  const text = phase === 'christmas' ? '🎄 Delivering 24 &amp; 25 December' : '🥂 Delivering 31 Dec &amp; 1 Jan'
  return `<a class="festive-hero-pill" href="#festive-card">${text}<span aria-hidden="true">→</span></a>`
}

function promoTicker() {
  const phase = promoCampaignPhase()
  const festive = phase ? null : festivePhase()
  const items = phase ? promoCampaign[phase] : festive ? festiveSeason[festive].ticker : promoTickerItems
  const tickerItems = [...items, ...items, ...(phase || festive ? items : [])]
    .map((item) => `<span class="promo-ticker-item">${item}</span>`)
    .join('')
  const tickerClass = phase ? ' promo-ticker-campaign' : festive ? ' promo-ticker-festive' : ''
  const tickerLabel = phase ? `${promoCampaign.name} offer` : festive ? `${festiveSeason[festive].label} delivery` : 'Bloomfield Flowers highlights'

  return `
    <div class="promo-ticker${tickerClass}" aria-label="${tickerLabel}">
      <div class="promo-ticker-track">${tickerItems}</div>
    </div>
  `
}

// Longest valid Nigerian number: +234 followed by 10 digits
const NIGERIA_PHONE_MAX_LENGTH = 14

function sanitizePhoneInput(value) {
  let cleaned = String(value ?? '').replace(/[^\d+]/g, '')
  const hasPlus = cleaned.startsWith('+')
  cleaned = cleaned.replace(/\+/g, '')
  if (hasPlus) cleaned = `+${cleaned}`
  return cleaned.slice(0, NIGERIA_PHONE_MAX_LENGTH)
}

function isValidNigerianPhone(value) {
  const digits = String(value ?? '').replace(/^\+/, '')
  if (!/^\d+$/.test(digits)) return false
  if (digits.startsWith('234')) return digits.length === 13
  return digits.length === 11 && digits.startsWith('0')
}

function deliverySlotRange(dateStr) {
  const day = dateStr ? new Date(dateStr + 'T12:00:00').getDay() : new Date().getDay()
  return day === 0
    ? { start: SUNDAY_SLOT_START, end: SUNDAY_SLOT_END }
    : { start: WEEKDAY_SLOT_START, end: WEEKDAY_SLOT_END }
}

function deliveryMinDate() {
  const now = new Date()
  const d = new Date(now)
  const { end } = deliverySlotRange(d.toISOString().split('T')[0])
  if (now.getHours() >= end) d.setDate(d.getDate() + 1)
  return d.toISOString().split('T')[0]
}

function deliveryMaxDate() {
  const d = new Date()
  d.setDate(d.getDate() + 30)
  return d.toISOString().split('T')[0]
}

function phSameDayNotice(visible) {
  const message = encodeURIComponent("Hi Bloomfield, I'd like a same-day delivery in Port Harcourt today.")
  return `<div class="ph-same-day-notice" data-ph-same-day-notice role="alert"${visible ? '' : ' hidden'}>
    <p><strong>Same-day delivery in Port Harcourt is arranged directly with us.</strong></p>
    <p>For delivery today, call or text us on ${phoneNumber}, ${instagramActive ? 'or send us a DM on Instagram, ' : 'or message us on WhatsApp, '}and we'll confirm what we can get to them today. To order here, choose tomorrow or a later date.</p>
    <div class="ph-same-day-actions">
      <a class="btn btn-primary btn-sm" href="tel:+2347011203325">Call us</a>
      <a class="btn btn-secondary btn-sm" href="${whatsappUrl}?text=${message}" target="_blank" rel="noreferrer">Text on WhatsApp</a>
      ${instagramActive ? `<a class="btn btn-secondary btn-sm" href="${instagramUrl}?hl=en" target="_blank" rel="noreferrer">DM on Instagram</a>` : ''}
    </div>
  </div>`
}

let phSameDayTracked = false

// Shows or hides the PH same-day notice for the checkout form's current values; returns true when it applies.
function syncPhSameDayNotice(form) {
  const blocked = isPhSameDayDelivery(
    form.querySelector('[name="city"]')?.value,
    form.querySelector('[name="deliveryMethod"]:checked')?.value || 'delivery',
    form.querySelector('[name="deliveryDate"]')?.value,
  )
  const notice = form.querySelector('[data-ph-same-day-notice]')
  if (notice) notice.hidden = !blocked
  const status = form.querySelector('[data-checkout-status]')
  if (!blocked && status?.dataset.reason === 'ph-same-day') {
    status.textContent = ''
    status.className = 'form-status'
    delete status.dataset.reason
  }
  if (blocked && !phSameDayTracked && window.BloomfieldConsent?.allows('analytics')) {
    phSameDayTracked = true
    window.BloomfieldConsent.event('ph_same_day_attempt')
  }
  return blocked
}

function deliveryTimeOptions(selected = '', dateStr = '') {
  const { start, end } = deliverySlotRange(dateStr)
  const opts = []
  for (let h = start; h <= end; h++) {
    const label = h < 12 ? `${h}:00 AM` : h === 12 ? '12:00 PM' : `${h - 12}:00 PM`
    const val = `${String(h).padStart(2, '0')}:00`
    opts.push(`<option value="${val}"${selected === val ? ' selected' : ''}>${label}</option>`)
  }
  return opts.join('')
}

const testimonials = [
  {
    name: 'Tosan A.',
    rating: 5,
    text: 'I rate the customer service a 10/10. I called their attention to my delivery and they made sure they got it fixed even when I asked them not to bother. It changed my whole experience with them and I will recommend them to my friends.',
    image: '/images/5_red_roses.webp',
  },
  {
    name: 'Adaeze J.',
    rating: 5,
    text: 'Excellent service, very prompt delivery and beautiful flowers. I recommend.',
    image: '/images/roses_with_fillers.webp',
  },
  {
    name: 'Oluwadamilola O.',
    rating: 5,
    text: 'The flowers were fresh, beautiful and arrived on time. Love the service.',
    image: '/images/optimized/barbie-deluxe.webp',
  },
  {
    name: 'Ngozi N.',
    rating: 5,
    text: 'Very quick response, exceptional customer service. Bouquet came very fresh.',
    image: '/images/products/the-seraphina/the-seraphina-02.webp',
  },
  {
    name: 'Tems K.',
    rating: 5,
    text: 'Very lovely flowers, swift responses and very polite and reliable.',
    image: '/images/bloom_no_2.webp',
  },
  {
    name: 'Mudah A.',
    rating: 5,
    text: "Very fast and reliable! Try them out, you won't regret it!",
    image: '/images/bloom_no_1.webp',
  },
]

// Homepage FAQ. Shown as an accordion and mirrored into FAQPage JSON-LD (injectFaqJsonLd) on the homepage only.
// Plain text answers (no HTML) so the visible copy and the structured data stay identical.
const siteFaqs = [
  ['Do you offer same-day flower delivery?', 'Yes. In Lagos and Abuja, orders confirmed before 2pm are delivered the same day. In Port Harcourt, same-day delivery is arranged on WhatsApp. Orders after 2pm go into the next delivery window.'],
  ['Which cities and areas do you deliver to?', 'We deliver across Lagos, Abuja and Port Harcourt. In Port Harcourt we cover PH town, Old GRA, Eastern Bypass, Trans Amadi, Woji and nearby areas; outskirts are confirmed before payment.'],
  ['How much is delivery?', 'It depends on the area. Delivery is roughly ₦4,000 to ₦10,000 in Lagos, ₦3,500 to ₦10,000 in Abuja and ₦5,000 to ₦6,000 in Port Harcourt. The exact fee is shown at checkout before you pay.'],
  ['How much do your bouquets cost?', 'Bouquets start from ₦45,000, and you can shop by budget, from under ₦100,000 to luxury arrangements over ₦600,000. Some prices differ slightly between cities.'],
  ['Can I order from outside Nigeria?', 'Yes. You can order from anywhere and pay online by card, and we deliver to your recipient in Lagos, Abuja or Port Harcourt.'],
  ['How can I pay?', 'Checkout is secure and accepts card, bank transfer and USSD.'],
  ['Can I add a card message?', 'Yes. Add your message at checkout and we will include it with the bouquet.'],
  ['Can you make a custom bouquet?', 'Yes. Tell us the occasion, colours, flowers and budget on our custom order page or on WhatsApp, and we will confirm availability before you pay.'],
  ['What time do you deliver?', 'You choose the delivery date at checkout. Deliveries run until 7pm, and we confirm the delivery details with you before the bouquet goes out.'],
]

const reviewAggregate = {
  ratingValue: 4.9,
  reviewCount: 34,
  bestRating: 5,
}

const featuredCollections = [
  {
    name: 'Romantic Bouquets',
    image: '/images/optimized/pink-bouquet.webp',
  },
  {
    name: 'Birthday Blooms',
    image: '/images/optimized/chrysanthemum-bouquet.webp',
  },
  {
    name: 'Celebration Flowers',
    image: '/images/optimized/celebration-flowers.webp',
  },
  {
    name: 'Luxury Arrangements',
    image: '/images/optimized/luxury-arrangements.webp',
  },
  {
    name: 'Just Because',
    image: '/images/optimized/just-because.webp',
  },
]


// Hero trust pills. Clarity showed people tapping these, so each one now links to the answer.
const heroHighlights = [
  { label: 'Same-day delivery', href: '/delivery#same-day' },
  { label: `${serviceCitiesShortText} delivery`, href: '/delivery#delivery-areas' },
  { label: 'Hand-tied premium bouquets', href: '/shop' },
]

const heroScene = {
  bouquetImage: '/images/optimized/hero-bouquet-softcut.webp',
  alt: 'Bloomfield Flowers signature bouquet',
  // The small line above the headline says where we deliver; the headline stays short so the photo shows on phones.
  eyebrow: 'Flower delivery in Lagos · Abuja · Port Harcourt',
  title: 'Luxury bouquets, beautifully delivered',
  underline: 'delivered',
  body: 'Romance, birthdays, apologies or just because. Gift-ready bouquets from ₦45,000 across Lagos, Abuja and Port Harcourt, with same-day delivery for confirmed orders placed before 2pm.',
}

// Moving hero: real bouquet photos that cross-fade with a slow zoom. The first one is the page's main image, so it
// loads straight away; the rest load after the page has finished loading. Each slide names the bouquet and links to it.
// BLOOM-style hero: each bouquet is a cut-out floating in its own colour world (background, text, petals and
// buttons all change with it). Mood lines come from each bouquet's real description.
const heroSlides = [
  {
    id: 'stargirl-bouquet', cutout: 'stargirl-bouquet', mood: 'Playful, romantic and made to be noticed.',
    theme: { bg: 'radial-gradient(120% 90% at 75% 40%, #fbf3fd 0%, #ecd7f3 50%, #d9b8e8 100%)', ink: '#4a2350', muted: 'rgba(74, 35, 80, 0.75)', accent: '#a0469a', btnBg: '#6e2f73', btnInk: '#fff', petalA: '#e8c6f0', petalB: '#b04fa8', glow: 'rgba(255, 255, 255, 0.75)' },
  },
  {
    id: 'ivory-ever-after', cutout: 'ivory-ever-after', mood: 'Graceful, fresh and quietly elegant.',
    theme: { bg: 'radial-gradient(120% 90% at 75% 40%, #ffffff 0%, #f8f2ea 50%, #ece1f0 100%)', ink: '#3d2f35', muted: 'rgba(61, 47, 53, 0.75)', accent: '#8f4c73', btnBg: '#8f4c73', btnInk: '#fff', petalA: '#ffffff', petalB: '#e6c9e8', glow: 'rgba(255, 255, 255, 0.9)' },
  },
  {
    id: 'queen-of-hearts', cutout: 'queen-of-hearts', mood: 'Bold, dramatic and unmistakably romantic.',
    theme: { bg: 'radial-gradient(120% 90% at 75% 40%, #8a2447 0%, #5a1230 45%, #3a0a1f 100%)', ink: '#fdf1f4', muted: 'rgba(253, 241, 244, 0.78)', accent: '#f3b3c6', btnBg: '#fdf1f4', btnInk: '#5a1230', petalA: '#b8325a', petalB: '#6e1f4a', glow: 'rgba(243, 179, 198, 0.35)' },
  },
  {
    id: 'thirty-mixed-spray-roses', cutout: 'thirty-mixed-spray-roses', mood: 'Thirty spray roses in pink, red and white.',
    theme: { bg: 'radial-gradient(120% 90% at 75% 40%, #fff3f6 0%, #f8d7e0 50%, #f1bccb 100%)', ink: '#5a1d3c', muted: 'rgba(90, 29, 60, 0.75)', accent: '#c2416b', btnBg: '#8f2f55', btnInk: '#fff', petalA: '#f4a6bb', petalB: '#d9416b', glow: 'rgba(255, 255, 255, 0.8)' },
  },
]

function heroThemeStyle(theme) {
  return `--bloom-ink:${theme.ink};--bloom-muted:${theme.muted};--bloom-accent:${theme.accent};--bloom-btn-bg:${theme.btnBg};--bloom-btn-ink:${theme.btnInk};--petal-a:${theme.petalA};--petal-b:${theme.petalB};--bloom-glow:${theme.glow}`
}

// "Shop by budget" row under the hero. Keys match shopPriceFilters, so each card opens the shop already filtered.
const budgetTiers = [
  { filter: 'under-100k', label: 'Under ₦100k', note: 'Sweet and thoughtful', image: '/images/products/the-seraphina/the-seraphina-02.webp' },
  { filter: '100k-300k', label: '₦100k – ₦300k', note: 'Birthday and romance favourites', image: '/images/products/grand-romance/grand-romance-01.webp' },
  { filter: '300k-600k', label: '₦300k – ₦600k', note: 'Grand gestures', image: '/images/products/pearl-roses-60/pearl-roses-60-01.webp' },
  { filter: 'over-600k', label: '₦600k and above', note: 'Unforgettable show-stoppers', image: '/images/products/spray-roses-large-150/spray-roses-large-150-01.webp' },
]

function heroPriceLabel(product) {
  const [low, high] = String(product.price).split(/\s*[-–]\s*/)
  return high ? `<span class="price-from">from </span>${low.trim()}` : low.trim()
}

function heroSlideData() {
  return heroSlides.map((slide) => ({ ...slide, product: products.find((p) => p.id === slide.id) })).filter((slide) => slide.product)
}

function heroStage() {
  const slides = heroSlideData()
  if (!slides.length) {
    return `<div class="hero-photo-wrap"><img src="${heroScene.bouquetImage}" alt="${heroScene.alt}" loading="eager" fetchpriority="high" decoding="async" width="569" height="549"></div>`
  }
  const pad = (n) => String(n).padStart(2, '0')
  return `
    <div class="bloom-stage" data-stage>
      <div class="bloom-glow" aria-hidden="true"></div>
      ${slides.map((slide, i) => {
        const big = `/images/cutouts/${slide.cutout}.webp`
        const small = `/images/cutouts/${slide.cutout}-sm.webp`
        const src = `srcset="${small} 520w, ${big} 900w" sizes="(max-width: 960px) 80vw, 560px" src="${big}"`
        return `<figure class="bloom-slide${i === 0 ? ' is-active' : ''}" data-stage-slide>
          <img ${i === 0 ? `${src} loading="eager" fetchpriority="high"` : `data-stage-src='${src}'`} alt="${esc(slide.product.name)}" decoding="async">
        </figure>`
      }).join('')}
      <div class="bloom-burst" aria-hidden="true" data-stage-burst></div>
      <div class="bloom-controls">
        <button type="button" class="bloom-nav" data-stage-nav="-1" aria-label="Previous bouquet"><span aria-hidden="true">‹</span></button>
        <div class="bloom-captions" aria-live="polite">
          ${slides.map((slide, i) => `<a class="bloom-caption${i === 0 ? ' is-active' : ''}" href="/product/${slide.id}" data-stage-caption${i === 0 ? '' : ' tabindex="-1" aria-hidden="true"'}>
            <span class="bloom-caption-name">${esc(slide.product.name)}</span>
            <span class="bloom-caption-price">${heroPriceLabel(slide.product)}</span>
            <span aria-hidden="true">→</span>
          </a>`).join('')}
        </div>
        <button type="button" class="bloom-nav" data-stage-nav="1" aria-label="Next bouquet"><span aria-hidden="true">›</span></button>
      </div>
      <p class="bloom-counter" aria-hidden="true"><span data-stage-count>01</span> / ${pad(slides.length)}</p>
    </div>
  `
}

function budgetRow() {
  return `
    <section class="section container budget-section section-tight-top" aria-labelledby="budget-title">
      <div class="section-heading section-heading-centered">
        <p class="eyebrow">Shop by budget</p>
        <h2 id="budget-title">Beautiful at every price</h2>
      </div>
      <div class="budget-grid">
        ${budgetTiers.map((tier, i) => `<a class="budget-card" href="/shop?price=${tier.filter}" data-reveal style="--reveal-delay:${i * 80}ms">
          ${cardImageTag(tier.image, '', 'width="320" height="400"')}
          <span class="budget-card-copy">
            <span class="budget-card-label">${tier.label}</span>
            <span class="budget-card-note">${tier.note} →</span>
          </span>
        </a>`).join('')}
      </div>
    </section>
  `
}

const careMoments = [
  {
    title: 'Cut stems at an angle',
    body: 'Cut each stem at a 45-degree angle before placing the bouquet in a vase. This helps the flowers take in water more easily.',
  },
  {
    title: 'Keep bacteria down',
    body: 'Add half a cap of bleach to the vase water to help slow bacteria growth and keep the water cleaner for longer.',
  },
  {
    title: 'Feed the flowers',
    body: 'Add 3 tablespoons of sugar to the water to help nourish the flowers after delivery.',
  },
  {
    title: 'Refresh the vase',
    body: 'Change the water every 2-3 days, rinse the vase, and trim the stems again so the bouquet stays fresh.',
  },
]

// Lily care guide on /flower-care (#lily-care). Product pages for bouquets with lilies link to it.
const lilyCare = {
  reasons: [
    ['They last much longer', 'A lily cut in full bloom has already used up part of its life. Buds open in your home, so you get every day of it, often one to two weeks of flowers instead of a few days.'],
    ['They arrive in perfect condition', 'Open lily petals are delicate and bruise easily. Closed buds handle the journey and the heat far better, so nothing arrives crushed or torn.'],
    ['No pollen on the way', 'Open lilies shed bright orange pollen that stains petals, wrapping and clothes. Closed buds keep it sealed until the flowers are safely in your vase.'],
    ['You get to watch them open', 'New blooms appear day after day, so the bouquet keeps changing and looks fresh for longer.'],
  ],
  timeline: [
    ['Day 1', 'Arrival', 'Buds are closed and firm, green to creamy white. One or two may already show colour. This is exactly how they should look.'],
    ['Days 2–3', 'Waking up', 'Buds swell and soften, the colour deepens and the first flowers open. Remove the pollen as each one opens.'],
    ['Days 4–7', 'Full bloom', 'Most flowers are open and the scent is at its strongest. Snip off any bloom that starts to fade.'],
    ['Day 8 onwards', 'Second wave', 'Later buds keep opening. Removing faded flowers sends water and energy to the buds that are left.'],
  ],
  steps: [
    ['Unwrap and trim', 'Remove the wrapping and cut 2–3 cm off each stem at an angle with clean, sharp scissors.'],
    ['Clear the waterline', 'Pull off any leaves that would sit below the water. Leaves in water rot and cloud it quickly.'],
    ['Fill a clean vase', 'Fill it about two-thirds with fresh, cool water and add flower food, or the sugar and bleach mix above.'],
    ['Choose the right spot', 'Keep lilies out of direct sun and away from cookers, fans, air-conditioning vents and fruit bowls. Ripening fruit gives off a gas that makes flowers fade faster.'],
    ['Top up every day', 'Lilies drink a lot. Check the water daily, and every two days change it and trim the stems again.'],
    ['Remove pollen and faded blooms', 'Take the pollen out of each flower as it opens, and cut off blooms once they wilt or brown, close to the main stem.'],
  ],
  arranging: [
    ['Cut to different heights', 'Trim the stems into three or four lengths. The shortest blooms should sit just above the rim of the vase.'],
    ['Build a support first', 'Criss-cross any greenery in the vase before the flowers go in. It forms a frame that holds the lily stems in place.'],
    ['Tallest at the back', 'Place the tallest lilies at the back, medium ones in the middle and the shortest at the front, without turning the vase as you go.'],
  ],
  faqs: [
    ['My lilies are still closed. Is something wrong?', 'No. Lilies usually start opening within two to four days, and very green buds take a little longer. Keep them in water in a bright room out of direct sun and they will open in their own time.'],
    ['Can I open the buds by hand?', 'Please don’t. Prising the petals apart bruises and tears them. To speed things up, trim the stems, give them plenty of fresh water and move the vase somewhere a little warmer with indirect light.'],
    ['How do I slow them down for an event?', 'Keep the vase in a cool, air-conditioned room out of the sun and use cool water. Move it somewhere warmer a day or two before you want the flowers open.'],
    ['Why have some buds not opened?', 'The smallest buds at the very tip of a stem sometimes stay closed. That is normal. Cutting off faded flowers lower down gives the remaining buds the best chance.'],
    ['How long will my lilies last?', 'With fresh water and regular trimming, a stem usually keeps flowering for one to two weeks as its buds open in turn. Each open flower lasts several days.'],
    ['The scent is very strong. What can I do?', 'Lily fragrance is at its fullest in warm, still rooms. Move the vase to a larger or airier space, such as a living room or hallway, rather than a bedroom.'],
  ],
  productIds: ['ivory-ever-after', 'lily-n-rose', 'mixed-lily'],
}

function hasLilies(product) {
  return /\blil(y|ies)\b/i.test(`${product.name} ${product.short || ''} ${product.description || ''}`)
}

const naira = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  maximumFractionDigits: 0,
})

const storageKey = 'bloomfield-cart'
const checkoutDraftKey = 'bloomfield-checkout-draft'
const cartCityKey = 'bloomfield-cart-city'
const shopViewKey = 'bloomfield-shop-view'
const shopReturnProductKey = 'bloomfield-shop-return-product'
const shopReturnScrollKey = 'bloomfield-shop-return-scroll'
const app = document.querySelector('#app')

let shopSort = 'featured'
let shopPriceFilter = 'all'
let shopViewMode = getInitialShopView()
let shopOccasionFilter = 'all'

const shopOccasionTabs = [
  { value: 'all', label: 'All' },
  { value: 'birthday', label: 'Birthday' },
  { value: 'romance', label: 'Romance' },
  { value: 'anniversary', label: 'Anniversaries' },
  { value: 'celebration', label: 'Celebrations' },
  { value: 'sympathy', label: 'Sympathy' },
]

const shopPriceFilters = {
  all: { label: 'All prices', test: () => true },
  'under-100k': { label: 'Under ₦100,000', test: (price) => price < 100000 },
  '100k-300k': { label: '₦100,000 – ₦300,000', test: (price) => price >= 100000 && price <= 300000 },
  '300k-600k': { label: '₦300,000 – ₦600,000', test: (price) => price > 300000 && price <= 600000 },
  'over-600k': { label: 'Over ₦600,000', test: (price) => price > 600000 },
}

const shopSortOptions = {
  featured: { label: 'Featured', sort: null },
  'price-asc': { label: 'Price: Low to High', sort: (a, b) => parsePriceValue(a.price) - parsePriceValue(b.price) },
  'price-desc': { label: 'Price: High to Low', sort: (a, b) => parsePriceValue(b.price) - parsePriceValue(a.price) },
  'name-asc': { label: 'Name: A to Z', sort: (a, b) => a.name.localeCompare(b.name) },
}

function getInitialShopView() {
  try {
    const saved = localStorage.getItem(shopViewKey)
    return saved === 'compact' || saved === 'dense' ? 'compact' : 'standard'
  } catch {
    return 'standard'
  }
}

function saveShopView(mode) {
  shopViewMode = mode === 'compact' || mode === 'dense' ? 'compact' : 'standard'
  try { localStorage.setItem(shopViewKey, shopViewMode) } catch { /* storage unavailable */ }
}



function getCart() {
  try {
    const cart = JSON.parse(localStorage.getItem(storageKey) || '[]')
    return Array.isArray(cart) ? cart.map((item) => ({
      ...item,
      qty: Number(item.qty) || 1,
      addOns: Array.isArray(item.addOns) ? item.addOns : [],
    })) : []
  } catch {
    return []
  }
}

function saveCart(cart) {
  try { localStorage.setItem(storageKey, JSON.stringify(cart)) } catch { /* storage unavailable */ }
}

function getCartCity() {
  try { return localStorage.getItem(cartCityKey) || 'Lagos' } catch { return 'Lagos' }
}
function saveCartCity(city) {
  try { localStorage.setItem(cartCityKey, city) } catch { }
}

function rememberShopReturn(productId) {
  if (!productId) return
  try {
    sessionStorage.setItem(shopReturnProductKey, productId)
    sessionStorage.setItem(shopReturnScrollKey, String(window.scrollY || 0))
  } catch { /* session storage unavailable */ }
}

function getShopReturn() {
  try {
    return {
      productId: sessionStorage.getItem(shopReturnProductKey) || '',
      scrollY: Number(sessionStorage.getItem(shopReturnScrollKey) || 0),
    }
  } catch {
    return { productId: '', scrollY: 0 }
  }
}

function clearShopReturn() {
  try {
    sessionStorage.removeItem(shopReturnProductKey)
    sessionStorage.removeItem(shopReturnScrollKey)
  } catch { /* session storage unavailable */ }
}

function showAddedToCartModal(product) {
  const prev = document.getElementById('cart-popup')
  if (prev) prev.remove()

  const backdrop = document.createElement('div')
  backdrop.id = 'cart-popup'
  backdrop.className = 'cart-popup-backdrop'
  backdrop.innerHTML = `
    <div class="cart-popup" role="dialog" aria-modal="true" aria-labelledby="cart-popup-title">
      <button class="cart-popup-close" type="button" aria-label="Close" data-cart-popup-close>&times;</button>
      <div class="cart-popup-icon">✓</div>
      <h3 id="cart-popup-title">Added to your cart</h3>
      <p><strong>${esc(product?.name || 'Item')}</strong> has been added to your cart.</p>
      <div class="cart-popup-actions">
        <a class="btn btn-primary" href="/cart" data-cart-popup-close>View Cart</a>
        <button class="btn btn-secondary" type="button" data-cart-popup-close>Keep Shopping</button>
      </div>
    </div>
  `
  document.body.appendChild(backdrop)
  requestAnimationFrame(() => requestAnimationFrame(() => backdrop.classList.add('is-visible')))

  const close = () => {
    document.removeEventListener('keydown', onKeydown)
    backdrop.classList.remove('is-visible')
    backdrop.addEventListener('transitionend', () => backdrop.remove(), { once: true })
  }
  const onKeydown = (event) => {
    if (event.key === 'Escape') close()
  }

  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) close()
  })
  backdrop.querySelectorAll('[data-cart-popup-close]').forEach((el) => {
    el.addEventListener('click', close)
  })
  document.addEventListener('keydown', onKeydown)
}

function showProductQuickView(productId) {
  const product = products.find((p) => p.id === productId)
  if (!product) return

  const prev = document.getElementById('quick-view-sheet')
  if (prev) prev.remove()

  const backdrop = document.createElement('div')
  backdrop.id = 'quick-view-sheet'
  backdrop.className = 'quick-view-backdrop'
  backdrop.innerHTML = `
    <div class="quick-view-sheet" role="dialog" aria-modal="true" aria-labelledby="quick-view-title">
      <button class="quick-view-close" type="button" aria-label="Close quick view" data-quick-view-close>&times;</button>
      <div class="quick-view-media">
        ${productGalleryMarkup(product, 'quick-view')}
      </div>
      <div class="quick-view-body">
        <p class="product-category">${esc(product.category)}${product.badge ? ` · <span class="product-badge-inline">${esc(product.badge)}</span>` : ''}</p>
        <h2 id="quick-view-title">${esc(product.name)}</h2>
        <p class="quick-view-price"><strong>${formatPrice(product.price)}${priceUnitMarkup(product)}</strong></p>
        <p>${esc(product.description || product.short)}</p>
        ${productBalloonNoteMarkup(product)}
        ${productAddOnsMarkup(product, 'quick-view')}
        ${productQuantityMarkup(product)}
        <div class="quick-view-actions">
          <button class="btn btn-primary" type="button" data-add="${product.id}">Add to Cart</button>
          <a class="btn btn-secondary" href="/product/${product.id}" data-product-link="${product.id}" data-quick-view-close>View Details</a>
        </div>
      </div>
    </div>
  `
  document.body.appendChild(backdrop)
  bindProductGalleries(backdrop)
  requestAnimationFrame(() => requestAnimationFrame(() => backdrop.classList.add('is-visible')))

  const close = () => {
    document.removeEventListener('keydown', onKeydown)
    backdrop.classList.remove('is-visible')
    backdrop.addEventListener('transitionend', () => backdrop.remove(), { once: true })
  }
  const onKeydown = (event) => {
    if (event.key === 'Escape') close()
  }

  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) close()
  })
  backdrop.querySelectorAll('[data-quick-view-close]').forEach((el) => {
    el.addEventListener('click', close)
  })
  backdrop.querySelectorAll('[data-product-link]').forEach((link) => {
    link.addEventListener('click', () => rememberShopReturn(link.dataset.productLink))
  })
  bindProductOptions(backdrop)
  backdrop.querySelectorAll('[data-add]').forEach((button) => {
    button.addEventListener('click', () => {
      if (handleAddToCart(button)) close()
    })
  })
  document.addEventListener('keydown', onKeydown)
}

const GA4_EVENT_NAMES = { AddToCart: 'add_to_cart', InitiateCheckout: 'begin_checkout', Purchase: 'purchase', ViewContent: 'view_item' }

function trackPixelEvent(event, params) {
  window.BloomfieldConsent?.marketingEvent(event, params)
  if (GA4_EVENT_NAMES[event]) {
    window.BloomfieldConsent?.event(GA4_EVENT_NAMES[event], {
      currency: params?.currency || 'NGN',
      value: params?.value,
      items: (params?.content_ids || []).map((id) => ({ item_id: id })),
    })
  }
}

function cartItemKey(item) {
  return `${item.id}::${[...(item.addOns || [])].sort().join(',')}`
}

const productOptionsScope = '.quick-view-body, .product-detail-copy, [data-product-options-scope]'
const MAX_PRODUCT_QTY = 50

function selectedProductAddOns(button) {
  const scope = button.closest(productOptionsScope)
  if (!scope) return []
  return [...scope.querySelectorAll('[data-product-addon]:checked')].map((input) => input.value)
}

function selectedProductQty(button) {
  const input = button.closest(productOptionsScope)?.querySelector('[data-product-qty]')
  const qty = Math.round(Number(input?.value || 1))
  return Math.min(MAX_PRODUCT_QTY, Math.max(1, Number.isFinite(qty) ? qty : 1))
}

// Add-on groups (e.g. balloon colour) are one-of choices the customer must make before adding to cart.
function productOptionGroups(product) {
  return [...new Set((product?.addOns || []).filter((addOn) => addOn.group).map((addOn) => addOn.group))]
}

function missingProductOptions(product, addOnIds = []) {
  const chosen = productAddOnDetails(product, addOnIds)
  return productOptionGroups(product).filter((group) => !chosen.some((addOn) => addOn.group === group))
}

function priceUnitMarkup(product) {
  return product.priceUnit ? ` <span class="price-unit">${esc(product.priceUnit)}</span>` : ''
}

function productBadgeMarkup(product) {
  return product.badge ? `<span class="product-badge">${esc(product.badge)}</span>` : ''
}

function addOnSummaryText(addOns = []) {
  const choices = addOns.filter((addOn) => addOn.group).map((addOn) => `${addOn.group}: ${addOn.name}`)
  const extras = addOns.filter((addOn) => !addOn.group).map((addOn) => addOn.name)
  return [...choices, ...(extras.length ? [`Includes ${extras.join(', ')}`] : [])].join(' · ')
}

// Returns true when the item was added; otherwise asks for the missing choice.
function handleAddToCart(button) {
  const product = products.find((p) => p.id === button.dataset.add)
  if (!product) return false
  const addOns = selectedProductAddOns(button)
  const missing = missingProductOptions(product, addOns)
  if (missing.length) {
    const scope = button.closest(productOptionsScope)
    if (!scope) {
      showProductQuickView(product.id)
      return false
    }
    scope.querySelectorAll('[data-option-group]').forEach((group) => {
      const error = group.querySelector('[data-option-error]')
      if (error) error.hidden = !missing.includes(group.dataset.optionGroup)
    })
    scope.querySelector('[data-option-group] input')?.focus()
    return false
  }
  addToCart(product.id, addOns, selectedProductQty(button))
  return true
}

function bindProductOptions(root) {
  root.querySelectorAll('[data-option-group] input').forEach((input) => {
    input.addEventListener('change', () => {
      const error = input.closest('[data-option-group]')?.querySelector('[data-option-error]')
      if (error) error.hidden = true
    })
  })
  root.querySelectorAll('[data-product-qty-step]').forEach((button) => {
    button.addEventListener('click', () => {
      const input = button.closest('.product-qty-picker')?.querySelector('[data-product-qty]')
      if (!input) return
      const next = (Math.round(Number(input.value)) || 1) + Number(button.dataset.productQtyStep)
      input.value = String(Math.min(MAX_PRODUCT_QTY, Math.max(1, next)))
    })
  })
}

function productQuantityMarkup(product) {
  if (!product.quantityLabel) return ''
  return `
    <div class="product-qty-picker">
      <p class="product-addons-title">${esc(product.quantityLabel)}</p>
      <div class="qty-controls">
        <button type="button" data-product-qty-step="-1" aria-label="Fewer">−</button>
        <input type="number" inputmode="numeric" min="1" max="${MAX_PRODUCT_QTY}" value="1" data-product-qty aria-label="${esc(product.quantityLabel)}">
        <button type="button" data-product-qty-step="1" aria-label="More">+</button>
      </div>
    </div>
  `
}

function productAddOnDetails(product, addOns = []) {
  const selected = new Set(addOns)
  return (product?.addOns || []).filter((addOn) => selected.has(addOn.id))
}

function productBalloonNoteMarkup(product) {
  if (product.id !== 'birthday-combo') return ''
  return `
    <aside class="product-balloon-note" aria-label="Add more balloons">
      <strong>Make it a bigger celebration</strong>
      <p>Want more balloons with your Birthday Combo? Add <a class="text-link" href="/product/helium-balloons" data-quick-view-close>Helium Balloons</a> or <a class="text-link" href="/product/heart-helium-balloons" data-quick-view-close>Heart-Shaped Helium Balloons</a> to your cart and choose your colour and quantity.</p>
    </aside>
  `
}

function productAddOnsMarkup(product, scope = 'detail') {
  if (!Array.isArray(product.addOns) || product.addOns.length === 0) return ''
  const extras = product.addOns.filter((addOn) => !addOn.group)
  const groups = productOptionGroups(product).map((group) => `
    <fieldset class="product-option-group" data-option-group="${esc(group)}">
      <legend class="product-addons-title">Choose a ${esc(group.toLowerCase())}</legend>
      <div class="product-option-chips">
        ${product.addOns.filter((addOn) => addOn.group === group).map((addOn) => `
          <label class="product-option-chip">
            <input type="radio" name="${esc(`${scope}-${product.id}-${group}`)}" value="${esc(addOn.id)}" data-product-addon>
            <span class="option-swatch" data-swatch="${esc(addOn.name.toLowerCase())}" aria-hidden="true"></span>
            <span>${esc(addOn.name)}</span>
          </label>
        `).join('')}
      </div>
      <p class="product-option-error" data-option-error role="alert" hidden>Please choose a ${esc(group.toLowerCase())}.</p>
    </fieldset>
  `).join('')
  if (!extras.length) return groups
  return `${groups}
    <div class="product-addons">
      <p class="product-addons-title">Add-ons</p>
      ${extras.map((addOn) => `
        <label class="product-addon-option">
          <input type="checkbox" value="${esc(addOn.id)}" data-product-addon>
          <span>${esc(addOn.name)}</span>
          <strong>+${formatPrice(addOn.price)}</strong>
        </label>
        ${addOn.hint ? `<p class="product-addon-hint">${esc(addOn.hint)}</p>` : ''}
      `).join('')}
    </div>
  `
}

function addToCart(productId, addOns = [], qty = 1) {
  const product = products.find((p) => p.id === productId)
  if (!product) return
  const selectedAddOns = Array.isArray(addOns) ? [...new Set(addOns)] : []
  const cart = getCart()
  const key = cartItemKey({ id: productId, addOns: selectedAddOns })
  const existing = cart.find((item) => cartItemKey(item) === key)
  if (existing) {
    existing.qty += qty
  } else {
    cart.push({ id: productId, qty, addOns: selectedAddOns })
  }
  saveCart(cart)
  renderApp()
  // Micro-interaction: the cart count pops when something is added
  document.querySelectorAll('.cart-badge').forEach((badge) => {
    badge.classList.remove('is-bumped')
    void badge.offsetWidth
    badge.classList.add('is-bumped')
  })
  showAddedToCartModal(product)
  trackPixelEvent('AddToCart', {
    content_ids: [product.id],
    content_name: product.name,
    content_type: 'product',
    value: productPriceValue(product) * qty,
    currency: 'NGN',
  })
}

function updateQty(itemKey, delta) {
  const cart = getCart()
    .map((item) => cartItemKey(item) === itemKey ? { ...item, qty: item.qty + delta } : item)
    .filter((item) => item.qty > 0)
  saveCart(cart)
  renderApp()
}

function formatPrice(price) {
  if (typeof price === 'number') return naira.format(price)
  if (price && typeof price === 'object') {
    const lagos = price.Lagos
    const abuja = price.Abuja
    const ph = price['Port Harcourt']
    if (Number.isFinite(Number(lagos)) && !Number.isFinite(Number(abuja)) && !Number.isFinite(Number(ph))) {
      return `${naira.format(lagos)} Lagos only`
    }
    if (lagos === abuja && abuja === ph) return naira.format(lagos)
    if (abuja === ph && lagos !== abuja) return `${naira.format(lagos)} Lagos / ${naira.format(abuja)} Abuja & PH`
    if (lagos === ph && lagos !== abuja) return `${naira.format(lagos)} Lagos & PH / ${naira.format(abuja)} Abuja`
    return Object.entries(price)
      .filter(([, value]) => Number.isFinite(Number(value)))
      .map(([city, value]) => `${naira.format(value)} ${city === 'Port Harcourt' ? 'PH' : city}`)
      .join(' / ')
  }
  return price
}

function productGallery(product) {
  const images = Array.isArray(product.gallery) && product.gallery.length ? product.gallery : [product.image]
  return [...new Set(images.filter(Boolean))]
}

function productGalleryMarkup(product, variant = 'detail') {
  const gallery = productGallery(product)
  return `
    <div class="product-gallery product-gallery-${variant}" aria-label="${esc(product.name)} photos">
      <div class="product-gallery-track">
        ${gallery.map((image, index) => `
          <figure class="product-gallery-slide">
            <img src="${image}" alt="${esc(product.name)}${gallery.length > 1 ? ` photo ${index + 1}` : ''}" loading="${index === 0 ? 'eager' : 'lazy'}" decoding="async">
          </figure>
        `).join('')}
      </div>
      ${gallery.length > 1 ? `
        <button class="product-gallery-arrow product-gallery-arrow-prev" type="button" data-gallery-nav="prev" aria-label="Previous ${esc(product.name)} photo">‹</button>
        <button class="product-gallery-arrow product-gallery-arrow-next" type="button" data-gallery-nav="next" aria-label="Next ${esc(product.name)} photo">›</button>
        <div class="product-gallery-dots" aria-hidden="true">
          ${gallery.map((_, index) => `<span class="product-gallery-dot${index === 0 ? ' is-active' : ''}"></span>`).join('')}
        </div>
      ` : ''}
    </div>
  `
}

function productCard(product) {
  return `
    <article class="product-card" id="product-${product.id}">
      <a class="product-card-media" href="/product/${product.id}" data-product-link="${product.id}">
        ${cardImageTag(product.image, product.name, 'width="400" height="480"')}
        ${productBadgeMarkup(product)}
        <span class="product-quick-view-hint">Tap for details</span>
      </a>
      <div class="product-body">
        <p class="product-category">${product.category}</p>
        <h3><a href="/product/${product.id}" data-product-link="${product.id}">${product.name}</a></h3>
        <p>${product.short}</p>
        <div class="product-meta">
          <strong>${formatPrice(product.price)}${priceUnitMarkup(product)}</strong>
          <div class="product-actions">
            ${productOptionGroups(product).length
              ? `<button class="btn btn-primary" type="button" data-quick-view="${product.id}">Choose ${esc(productOptionGroups(product)[0])}</button>`
              : `<button class="btn btn-primary" data-add="${product.id}">Add to Cart</button>`}
            <button class="btn btn-secondary" type="button" data-quick-view="${product.id}">Quick View</button>
          </div>
        </div>
      </div>
    </article>
  `
}

const CHECKOUT_DRAFT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000 // 7 days

function getCheckoutDraft() {
  try {
    const draft = JSON.parse(localStorage.getItem(checkoutDraftKey) || '{}')
    if (draft._savedAt && Date.now() - draft._savedAt > CHECKOUT_DRAFT_MAX_AGE_MS) {
      localStorage.removeItem(checkoutDraftKey)
      return {}
    }
    return draft
  } catch {
    return {}
  }
}

function saveCheckoutDraft(draft) {
  try {
    localStorage.setItem(checkoutDraftKey, JSON.stringify({ ...draft, _savedAt: Date.now() }))
  } catch { /* storage unavailable */ }
}

function getDeliveryFee() {
  const draft = getCheckoutDraft()
  if ((draft.deliveryMethod || 'delivery') === 'pickup') return 0
  const { fee } = lookupDeliveryFee(draft.city || getCartCity() || 'Lagos', draft.area || '')
  return fee ?? 0
}

function deliveryFeeSummary(city, area, isPickup = false) {
  if (isPickup) return { fee: 0, feeText: naira.format(0), canPay: true, pending: false }
  const { fee } = lookupDeliveryFee(city || getCartCity() || 'Lagos', area || '')
  const pending = Boolean(area && area.trim()) && !fee
  return {
    fee: fee ?? 0,
    feeText: fee ? naira.format(fee) : 'To be confirmed',
    canPay: Boolean(fee) || pending,
    pending,
  }
}

function areaSuggestionOptions(city) {
  return deliveryAreaSuggestions(city || getCartCity() || 'Lagos').map((name) => `<option value="${esc(name)}"></option>`).join('')
}

function renderDeliveryFeeContent(city, area) {
  if (!area || !area.trim()) {
    return `<p class="delivery-fee-note">Enter your area above to see the estimated delivery fee.</p>`
  }
  const { fee, exact } = lookupDeliveryFee(city || getCartCity() || 'Lagos', area)
  if (!fee) {
    return `<p class="delivery-fee-note delivery-fee-pending"><strong>Delivery fee to be confirmed.</strong> This area isn't on our standard delivery list, so you'll pay for your bouquet only now. We'll contact you to confirm the delivery fee (and that we can deliver there) before we dispatch.</p>`
  }
  return `
    <div class="delivery-fee-amount">${naira.format(fee)}</div>
    <p class="delivery-fee-note">${exact ? 'Estimated fee for your area.' : 'Estimated fee — exact amount may vary by location.'}</p>
  `
}

function checkoutGrandTotal(city = '') {
  return cartTotal(city) + getDeliveryFee()
}

function discountAmount() {
  return Math.max(0, Number(appliedDiscount?.discountAmount || 0))
}

function renderCheckoutDeliveryText(feeSummary) {
  if (appliedDiscount?.freeDelivery && feeSummary.canPay && !feeSummary.pending) {
    return `<span style="text-decoration:line-through;color:#aaa">${naira.format(feeSummary.fee)}</span> <strong style="color:#C27E8C">Free</strong>`
  }
  return feeSummary.feeText
}

function renderCheckoutTotalText(subtotal, feeSummary) {
  const discountedSubtotal = Math.max(0, subtotal - discountAmount())
  if (!feeSummary.canPay) return `${naira.format(discountedSubtotal)} + delivery`
  if (feeSummary.pending && !appliedDiscount?.freeDelivery) return `${naira.format(discountedSubtotal)} + delivery (to be confirmed)`
  const deliveryFee = appliedDiscount?.freeDelivery ? 0 : feeSummary.fee
  return naira.format(discountedSubtotal + deliveryFee)
}

function updateCheckoutSummary(city, area, isPickup) {
  const feeSummary = deliveryFeeSummary(city, area, isPickup)
  const subtotal = cartTotal(city)
  const deliveryEl = document.querySelector('[data-checkout-delivery]')
  const subtotalEl = document.querySelector('[data-checkout-subtotal]')
  const totalEl = document.querySelector('[data-checkout-total]')
  const discountLine = document.querySelector('[data-discount-line]')
  const codeLabel = document.querySelector('[data-discount-code-label]')
  const discountAmountEl = document.querySelector('[data-discount-amount]')

  if (subtotalEl) subtotalEl.textContent = naira.format(subtotal)
  if (deliveryEl) deliveryEl.innerHTML = renderCheckoutDeliveryText(feeSummary)
  if (totalEl) totalEl.textContent = renderCheckoutTotalText(subtotal, feeSummary)
  if (discountLine) discountLine.classList.toggle('hidden', !appliedDiscount)
  if (codeLabel) codeLabel.textContent = appliedDiscount?.code || ''
  if (discountAmountEl) discountAmountEl.textContent = naira.format(discountAmount())
}

function getTransactionRefFromUrl() {
  const params = new URLSearchParams(window.location.search)
  return params.get('transaction_ref') || params.get('reference') || ''
}

// Pages the app renders itself (everything else, e.g. /birthday-flowers-lagos, is a static page).
const APP_ROUTES = new Set(['home', 'shop', 'about', 'custom-orders', 'delivery', 'flower-care', 'contact', 'cart', 'checkout', 'checkout-complete', 'terms', 'privacy'])

function routePath(route) {
  return !route || route === 'home' ? '/' : `/${route}`
}

// Old links used #/ addresses (bloomfieldflowers.ng/#/shop). Move them to the clean path without a reload.
function migrateLegacyHashRoute() {
  if (!location.hash.startsWith('#/')) return false
  const legacy = location.hash.slice(2)
  const [route, query = ''] = legacy.split('?')
  const search = [location.search.slice(1), query].filter(Boolean).join('&')
  history.replaceState(null, '', routePath(route) + (search ? `?${search}` : ''))
  return true
}

function checkoutResultState() {
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '')
  if (!path || path === 'index.html') return 'home'
  return path
}

function isAppPath(pathname) {
  const route = pathname.replace(/^\/+|\/+$/g, '') || 'home'
  return APP_ROUTES.has(route) || /^product\/[\w-]+$/.test(route)
}

function navigateTo(path) {
  if (path === location.pathname + location.search) return
  history.pushState(null, '', path)
  renderApp()
}

function cartDetailed(city = '') {
  return getCart()
    .map((item) => {
      const product = products.find((p) => p.id === item.id)
      if (!product) return null
      const activeCity = city || getCartCity() || 'Lagos'
      const available = isProductAvailable(product, activeCity)
      const basePrice = productPriceValue(product, city)
      const addOns = productAddOnDetails(product, item.addOns)
      const addOnsTotal = addOns.reduce((sum, addOn) => sum + parsePriceValue(addOn.price, city), 0)
      return {
        ...item,
        key: cartItemKey(item),
        product,
        addOns,
        unitPrice: basePrice + addOnsTotal,
        subtotal: available ? (basePrice + addOnsTotal) * item.qty : 0,
        available,
      }
    })
    .filter(Boolean)
}

function cartCount() {
  return getCart().reduce((sum, item) => sum + item.qty, 0)
}

function cartTotal(city = '') {
  return cartDetailed(city).reduce((sum, item) => sum + item.subtotal, 0)
}

function shell(content, route = '') {
  const navItems = [
    ['home', 'Home'],
    ['shop', 'Shop'],
    ['about', 'About'],
    ['custom-orders', 'Custom Orders'],
    ['delivery', 'Delivery'],
    ['flower-care', 'Flower Care'],
    ['contact', 'Contact'],
  ]

  return `
    <div class="site-shell">
      <header class="site-header">
        ${promoTicker()}
        <div class="container nav-row">
          <a class="brand" href="/">
            <span class="brand-logo-wrap">
              <img class="brand-logo-static" src="${primaryLogo}" alt="Bloomfield Flowers logo">
            </span>
            <span>Bloomfield Flowers</span>
          </a>
          <div class="nav-actions">
            <button class="nav-toggle" type="button" data-nav-toggle aria-expanded="false" aria-label="Open navigation menu">
              <span></span><span></span><span></span>
            </button>
            <nav class="nav-links" data-nav-panel aria-label="Primary navigation">
              ${navItems.map(([key, label]) => `<a href="${routePath(key)}" class="${route === key ? 'is-active' : ''}">${label}</a>`).join('')}
              <a href="/cart" class="cart-link ${route === 'cart' ? 'is-active-cart' : ''}"><span>Cart</span> <span class="cart-badge">${route === 'checkout-complete' ? '' : cartCount()}</span></a>
            </nav>
          </div>
        </div>
      </header>
      ${content}
      <footer class="site-footer">
        <div class="container footer-grid">
          <div>
            <h3>Bloomfield Flowers</h3>
            <p>Luxury bouquets, everyday gifting, romance, celebrations, and custom floral moments, beautifully arranged for ${serviceCitiesText}.</p>
          </div>
          <div>
            <h4>Quick Links</h4>
            <a href="/shop">Shop</a>
            <a href="/custom-orders">Custom Orders</a>
            <a href="/delivery">Delivery Info</a>
            <a href="/flower-care">Flower Care</a>
          </div>
          <div>
            <h4>Order & contact</h4>
            <div class="social-btn-group">
              <a class="social-btn" href="${whatsappUrl}" target="_blank" rel="noreferrer">${waIcon} WhatsApp us</a>
              <a class="social-btn" href="mailto:${emailAddress}">${emailIcon} ${emailAddress}</a>
              ${socialFollowButtons()}
            </div>
          </div>
        </div>
        <div class="footer-seo-links">
          <p>Lagos: <a href="/flower-delivery-lagos">Flower delivery</a> · <a href="/birthday-flowers-lagos">Birthday flowers</a> · <a href="/anniversary-flowers-lagos">Anniversary flowers</a> · <a href="/graduation-flowers-lagos">Graduation flowers</a></p>
          <p>Abuja: <a href="/flower-delivery-abuja">Flower delivery</a> · <a href="/birthday-flowers-abuja">Birthday flowers</a> · <a href="/anniversary-flowers-abuja">Anniversary flowers</a> · <a href="/graduation-flowers-abuja">Graduation flowers</a></p>
          <p>Port Harcourt: <a href="/flower-delivery-port-harcourt">Flower delivery</a> · <a href="/birthday-flowers-port-harcourt">Birthday flowers</a> · <a href="/anniversary-flowers-port-harcourt">Anniversary flowers</a> · <a href="/graduation-flowers-port-harcourt">Graduation flowers</a></p>
        </div>
        <div class="footer-legal">
          <p>&copy; ${new Date().getFullYear()} Bloomfield Flowers. All rights reserved.</p>
          <p><a href="/terms">Terms &amp; Conditions</a> · <a href="/privacy">Privacy Policy</a> · <button type="button" class="footer-link-button" data-cookie-settings>Cookie settings</button></p>
        </div>
      </footer>
    </div>
  `
}

function homePage() {
  return shell(`
    <main>
      <section class="hero-section hero-section-reimagined hero-bloom" data-hero-bloom style="${heroSlides.length ? heroThemeStyle(heroSlides[0].theme) : ''}">
        <div class="bloom-backdrops" aria-hidden="true">
          ${heroSlides.map((slide, i) => `<div class="bloom-backdrop${i === 0 ? ' is-active' : ''}" data-stage-backdrop style="background:${slide.theme.bg}"></div>`).join('')}
        </div>
        <div class="bloom-petals" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<span class="bloom-petal bloom-petal-${i + 1}"><i></i></span>`).join('')}</div>
        <div class="container hero-reimagined-shell hero-reimagined-shell-final">
          <div class="hero-copy-panel hero-copy-panel-reimagined hero-copy-panel-final">
            ${festiveHeroPill() || `<p class="hero-mini-copy">${heroScene.eyebrow}</p>`}
            <p class="bloom-kicker" data-stage-kicker>${heroSlideData().length ? `01 — ${esc(heroSlideData()[0].product.name)}` : ''}</p>
            <h1>${heroScene.title.replace(heroScene.underline, `<span class="bloom-script">${heroScene.underline}.</span>`)}</h1>
            <p class="bloom-mood" data-stage-mood>${heroSlides[0]?.mood || ''}</p>
            <p class="hero-copy">${heroScene.body}</p>
            <div class="hero-actions hero-actions-final">
              <a class="btn btn-primary" href="/shop">Shop Bouquets</a>
              <a class="btn btn-secondary" href="/custom-orders">Request Custom Order</a>
            </div>
          </div>
          ${heroStage()}
          <div class="hero-highlights hero-highlights-trust hero-highlights-row">
            ${heroHighlights.map((item) => `<a class="hero-highlight-pill hero-highlight-pill-trust hero-highlight-link" href="${item.href}">${item.label}<span aria-hidden="true">›</span></a>`).join('')}
          </div>
        </div>
      </section>

      ${promoBanner('home') || festiveBanner('home')}

      ${budgetRow()}

      <section class="section container">
        <div class="section-heading">
          <p class="eyebrow">Best sellers</p>
          <h2>Start with our most gift-ready bouquets</h2>
        </div>
        <div class="product-grid product-grid-featured">
          ${products.filter((product) => product.badge === 'Best seller').slice(0, 6).map((product) => productCard(product)).join('')}
        </div>
      </section>

      <section class="section section-soft section-story-band">
        <div class="container two-col story-grid story-grid-polished">
          <div class="story-visual-card">
            <img src="/images/optimized/just-because.webp" alt="Bloomfield Flowers arrangement detail" loading="lazy" decoding="async">
          </div>
          <div>
            <p class="eyebrow">About Bloomfield Flowers</p>
            <h2>Thoughtfully curated bouquets for life's most meaningful moments</h2>
            <p>At Bloomfield Flowers, we create arrangements that feel elegant, expressive, and gift-worthy. We serve ${serviceCitiesText} with premium gifting, custom bouquets, romance flowers, birthday blooms, and same-day delivery for confirmed orders placed before 2pm.</p>
            <a class="text-link" href="/about">Learn more about Bloomfield Flowers</a>
          </div>
        </div>
      </section>

      <section class="section container">
        <div class="section-heading">
          <p class="eyebrow">Why us</p>
          <h2>Why Bloomfield Flowers</h2>
        </div>
        <div class="bullet-grid">
          ${['Premium bouquet styling with gift-ready presentation', 'Same-day delivery available for confirmed orders before 2pm', `Serving ${serviceCitiesText} with elegant bouquets for gifting moments`, 'Custom bouquet options for personal requests and special occasions', 'Clear delivery confirmation before payment so expectations stay aligned'].map((item) => `<div class="bullet-card">${item}</div>`).join('')}
        </div>
      </section>

      <section class="section container">
        <div class="section-heading section-heading-centered">
          <p class="eyebrow">Customer love</p>
          <h2>What customers are saying about Bloomfield Flowers</h2>
          <p>${reviewAggregate.ratingValue} out of 5 from ${reviewAggregate.reviewCount} Google reviews — real feedback from people who have received Bloomfield bouquets.</p>
        </div>
        <div class="review-grid">
          ${testimonials.map((review) => `
            <article class="review-card testimonial-card">
              <img src="${review.image}" alt="A bouquet from Bloomfield Flowers" loading="lazy" decoding="async" width="400" height="335">
              <div class="testimonial-body">
                <div class="testimonial-stars" aria-label="${review.rating} out of 5 stars">${'★'.repeat(review.rating)}</div>
                <p class="testimonial-text">&ldquo;${review.text}&rdquo;</p>
                <p class="testimonial-author">${review.name} <span class="testimonial-source">· Google review</span></p>
              </div>
            </article>
          `).join('')}
        </div>
      </section>

      <section class="section container home-faq" id="faq">
        <div class="section-heading section-heading-centered">
          <p class="eyebrow">Questions</p>
          <h2>Frequently asked questions</h2>
          <p>Delivery, prices and ordering, answered.</p>
        </div>
        <div class="lily-faq home-faq-list">
          ${siteFaqs.map(([q, a]) => `
            <details class="lily-faq-item">
              <summary>${q}</summary>
              <p>${a}</p>
            </details>
          `).join('')}
        </div>
        <p class="home-faq-more">Still have a question? <a class="text-link" href="${whatsappUrl}" target="_blank" rel="noreferrer">WhatsApp us</a>.</p>
      </section>

      ${instagramActive ? `<section class="section container ig-feed-section" id="ig-feed-section">
        <div class="section-heading section-heading-centered">
          <p class="eyebrow">Follow us on Instagram</p>
          <h2>@${instagramHandle}</h2>
          <p>Fresh arrangements, behind-the-scenes, and gifting inspiration straight from our studio.</p>
        </div>
        <div class="ig-feed-grid" id="ig-feed-grid">
          ${Array.from({ length: 6 }, () => '<div class="ig-post-skeleton"></div>').join('')}
        </div>
        <div class="ig-feed-footer">
          <a class="btn btn-secondary" href="${instagramUrl}" target="_blank" rel="noreferrer">${igIcon} Follow @${instagramHandle}</a>
        </div>
      </section>` : `<section class="section container follow-section" id="follow-section">
        <div class="section-heading section-heading-centered">
          <p class="eyebrow">Follow Bloomfield</p>
          <h2>See our latest bouquets</h2>
          <p>New arrangements, deliveries and behind-the-scenes, on ${instagramFollow ? 'Instagram, TikTok and X' : 'TikTok and X'}.</p>
        </div>
        <div class="social-btn-group follow-section-links">
          ${socialFollowButtons()}
        </div>
      </section>`}

      <section class="section container cta-band cta-band-polished section-tight-bottom">
        <div>
          <p class="eyebrow">Custom bouquets</p>
          <h2>Need something personal and beautifully styled?</h2>
          <p>Create a bouquet that feels uniquely made for your moment. Tell us your style, color palette, and occasion, and we'll craft something beautiful for you, then confirm flower availability before payment.</p>
        </div>
        <div class="cta-actions-stack">
          <a class="btn btn-primary" href="/custom-orders">Request a Custom Bouquet</a>
          ${instagramActive
            ? `<a class="btn btn-secondary" href="${instagramUrl}?hl=en" target="_blank" rel="noreferrer">Message us on Instagram</a>`
            : `<a class="btn btn-secondary" href="${whatsappMessageUrl("Hi Bloomfield, I'd like a custom bouquet.")}" target="_blank" rel="noreferrer">Message us on WhatsApp</a>`}
        </div>
      </section>
    </main>
  `, 'home')
}

function shopPage() {
  const priceFiltered = products.filter((product) => shopPriceFilters[shopPriceFilter].test(parsePriceValue(product.price)))
  const occasionFiltered = shopOccasionFilter === 'all'
    ? priceFiltered
    : priceFiltered.filter((p) => p.tags && p.tags.includes(shopOccasionFilter))
  const sortFn = shopSortOptions[shopSort].sort
  const visible = sortFn ? [...occasionFiltered].sort(sortFn) : occasionFiltered

  const occasionLabel = shopOccasionTabs.find((t) => t.value === shopOccasionFilter)?.label || 'All'
  const isFiltered = visible.length !== products.length

  return shell(`
    ${promoBanner('shop') || festiveBanner('shop')}
    <main class="section container">
      <div class="section-heading">
        <p class="eyebrow">Shop bouquets</p>
        <h1>Elegant florals designed for gifting</h1>
        <p>Explore beautifully curated bouquets for birthdays, anniversaries, romantic gestures, celebrations, and everyday surprises.</p>
      </div>
      <div class="shop-occasion-tabs" role="tablist" aria-label="Filter by occasion">
        ${shopOccasionTabs.map(({ value, label }) => `
          <button type="button" role="tab" class="shop-occasion-tab${shopOccasionFilter === value ? ' is-active' : ''}" data-occasion-tab="${value}" aria-selected="${shopOccasionFilter === value}">${label}</button>
        `).join('')}
      </div>
      <div class="shop-toolbar">
        <p>${isFiltered ? `Showing ${visible.length} of ${products.length} bouquets${shopOccasionFilter !== 'all' ? ` for ${occasionLabel}` : ''}.` : `${products.length} bouquets available.`}</p>
        <div class="shop-filters">
          <div class="shop-view-toggle" aria-label="Shop view">
            <button type="button" class="${shopViewMode === 'standard' ? 'is-active' : ''}" data-shop-view="standard" aria-label="Standard shop view" title="Standard view">
              <span class="view-icon view-icon-standard" aria-hidden="true"><span></span><span></span><span></span><span></span></span>
              <span class="shop-view-label">Standard</span>
            </button>
            <button type="button" class="${shopViewMode === 'compact' ? 'is-active' : ''}" data-shop-view="compact" aria-label="Compact shop view" title="Compact view">
              <span class="view-icon view-icon-compact" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></span>
              <span class="shop-view-label">Compact</span>
            </button>
          </div>
          <label class="shop-filter-label">
            Price
            <select class="shop-filter-select" data-shop-price-filter>
              ${Object.entries(shopPriceFilters).map(([value, { label }]) => `
                <option value="${value}" ${value === shopPriceFilter ? 'selected' : ''}>${label}</option>
              `).join('')}
            </select>
          </label>
          <label class="shop-filter-label">
            Sort by
            <select class="shop-filter-select" data-shop-sort>
              ${Object.entries(shopSortOptions).map(([value, { label }]) => `
                <option value="${value}" ${value === shopSort ? 'selected' : ''}>${label}</option>
              `).join('')}
            </select>
          </label>
        </div>
        <a class="btn btn-secondary" href="/custom-orders">Need a custom bouquet?</a>
      </div>
      ${visible.length === 0 ? `
        <div class="empty-state">
          <h3>No bouquets match your filters</h3>
          <p>Try a different occasion or price filter, or get in touch for a custom arrangement.</p>
          <a class="btn btn-primary" href="/custom-orders">Request a Custom Order</a>
        </div>
      ` : `
      <div class="product-grid ${shopViewMode === 'compact' ? 'product-grid-compact' : ''}">
        ${visible.map((product) => productCard(product)).join('')}
      </div>
      ${shopEndPromptMarkup()}
      `}
    </main>
  `, 'shop')
}

const shopEndPromptMessage = "Hi Bloomfield, I have an inspiration image for a bouquet. Can you make something like this?"
const shopEndPromptKey = 'bloomfield-shop-end-prompt-seen'
let shopEndObserver = null

// Grids show a 640px "-card" copy of each product's main photo (made by scripts/make-card-images.py);
// product pages keep the full-size photos. Falls back to the full photo if a card copy is missing.
function cardImageTag(url, alt, attrs = '') {
  const card = url.endsWith('.webp') ? url.replace(/\.webp$/, '-card.webp') : url
  return `<img src="${card}" alt="${alt}" loading="lazy" decoding="async"${attrs ? ' ' + attrs : ''}${card !== url ? ` onerror="this.onerror=null;this.src='${url}'"` : ''}>`
}

function shopEndPromptMarkup() {
  const actions = (size = '') => `
    <a class="btn btn-primary${size}" href="${whatsappMessageUrl(shopEndPromptMessage)}" target="_blank" rel="noreferrer" data-shop-end-cta="whatsapp">Send inspiration on WhatsApp</a>
    <a class="btn btn-secondary${size}" href="/custom-orders" data-shop-end-cta="customise">Customise a bouquet</a>`
  return `
    <section class="shop-end-prompt" data-shop-end-card aria-labelledby="shop-end-title">
      <div>
        <p class="eyebrow">Made for you</p>
        <h3 id="shop-end-title">Can't find what meets your taste?</h3>
        <p>Send us a message with your inspiration image, or customise one of our existing bouquets.</p>
      </div>
      <div class="shop-end-actions">${actions()}</div>
    </section>
    <aside class="shop-end-toast" data-shop-end-toast role="dialog" aria-label="Can't find what meets your taste?" hidden>
      <button type="button" class="shop-end-toast-close" data-shop-end-close aria-label="Close">×</button>
      <strong>Can't find what meets your taste?</strong>
      <p>Send us your inspiration image, or customise one of our bouquets.</p>
      <div class="shop-end-actions">${actions(' btn-sm')}</div>
    </aside>`
}

function bindShopEndPrompt() {
  shopEndObserver?.disconnect()
  shopEndObserver = null
  const toast = document.querySelector('[data-shop-end-toast]')
  const card = document.querySelector('[data-shop-end-card]')
  const lastProduct = document.querySelector('.product-grid > :last-child')
  if (!toast || !card || !lastProduct || typeof IntersectionObserver !== 'function') return
  document.querySelectorAll('[data-shop-end-cta]').forEach((link) => link.addEventListener('click', () => {
    window.BloomfieldConsent?.event('shop_end_prompt_click', { cta: link.dataset.shopEndCta })
  }))
  const hide = () => { toast.hidden = true }
  toast.querySelector('[data-shop-end-close]')?.addEventListener('click', hide)
  let seen = false
  try { seen = sessionStorage.getItem(shopEndPromptKey) === '1' } catch { /* storage unavailable */ }
  shopEndObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.target === card && entry.isIntersecting) hide()
      if (entry.target !== lastProduct || !entry.isIntersecting || seen) continue
      // Don't stack on top of the cookie banner; the inline card below still carries the message.
      if (document.querySelector('[data-bf-banner]:not([hidden])')) continue
      seen = true
      try { sessionStorage.setItem(shopEndPromptKey, '1') } catch { /* storage unavailable */ }
      toast.hidden = false
      window.BloomfieldConsent?.event('shop_end_prompt_view')
    }
  }, { threshold: 0.5 })
  shopEndObserver.observe(lastProduct)
  shopEndObserver.observe(card)
}

function productPage(id) {
  const product = products.find((p) => p.id === id)

  if (!product) {
    return shell(`
      <main class="section container">
        <div class="empty-state">
          <h3>Bouquet not found</h3>
          <p>This bouquet may have been renamed or is no longer available.</p>
          <a class="btn btn-primary" href="/shop">Back to Shop</a>
        </div>
      </main>
    `, 'shop')
  }

  return shell(`
    <main class="section container">
      <p class="breadcrumb"><a href="/shop" data-shop-back="${product.id}">&larr; Back to Shop</a></p>
      <div class="two-col story-grid-polished product-detail-grid">
        <div class="story-visual-card product-detail-visual">
          ${productGalleryMarkup(product, 'detail')}
        </div>
        <div class="about-copy product-detail-copy">
          <p class="product-category">${product.category}${product.badge ? ` · <span class="product-badge-inline">${esc(product.badge)}</span>` : ''}</p>
          <h1>${product.name}</h1>
          <p class="product-detail-price"><strong>${formatPrice(product.price)}${priceUnitMarkup(product)}</strong></p>
          <p>${product.description}</p>
          ${hasLilies(product) ? '<p class="lily-product-note">Lilies arrive in bud and open over a few days. <a class="text-link" href="/flower-care#lily-care">Read our lily care guide</a>.</p>' : ''}
          ${productBalloonNoteMarkup(product)}
          ${productAddOnsMarkup(product)}
          ${productQuantityMarkup(product)}
          <div class="product-actions product-detail-actions">
            <button class="btn btn-primary" data-add="${product.id}">Add to Cart</button>
            <a class="btn btn-secondary" href="${instagramActive ? (product.instagramPost || instagramUrl + '?hl=en') : whatsappMessageUrl(`Hi Bloomfield, I'd like to customise the ${product.name}.`)}" target="_blank" rel="noreferrer">${instagramActive ? 'DM to Customize' : 'WhatsApp to Customize'}</a>
          </div>
          <p>Need a custom size or colour palette? <a class="text-link" href="/custom-orders">Request a custom bouquet</a>.</p>
        </div>
      </div>
    </main>
  `, 'shop')
}

function aboutPage() {
  return shell(`
    <main>
      <section class="section container two-col story-grid-polished">
        <div class="story-visual-card">
          <img src="/images/optimized/century-of-roses.webp" alt="Bloomfield century of roses arrangement" loading="lazy" decoding="async">
        </div>
        <div class="about-copy">
          <p class="eyebrow">About</p>
          <h1>We make gifting feel like a moment</h1>
          <p>Bloomfield Flowers is a Nigeria-based floral studio creating beautifully curated bouquets for meaningful moments across ${serviceCitiesText}. We believe flowers are more than gifts — they are expressions of love, care, celebration, and thoughtfulness.</p>
          <p>Every arrangement is carefully styled, elegantly presented, and easy to order. We work closely with each customer to make sure the bouquet feels personal, gift-ready, and exactly right for the moment.</p>
          <a class="btn btn-primary" href="/shop">Shop Bouquets</a>
        </div>
      </section>
      <section class="section section-soft">
        <div class="container">
          <div class="section-heading section-heading-centered">
            <p class="eyebrow">What we stand for</p>
            <h2>The Bloomfield difference</h2>
          </div>
          <div class="bullet-grid">
            ${[
              ['Thoughtfully curated', 'Every bouquet is selected and styled with care, not just assembled.'],
              ['Elegant presentation', 'Gift-ready from the first look — packaging that matches the flowers.'],
              ['Personal gifting', 'We treat every order like it matters, because to someone it does.'],
              ['Warm experience', 'Secure online checkout with delivery details confirmed every step of the way.'],
              [`${serviceCitiesShortText} delivery`, 'Same-day delivery for confirmed orders placed before 2pm.'],
            ].map(([title, body]) => `
              <div class="bullet-card about-value-card">
                <h3>${title}</h3>
                <p>${body}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </section>
    </main>
  `, 'about')
}

function customOrdersPage() {
  return shell(`
    <main class="section container split-page">
      <div>
        <p class="eyebrow">Custom Orders</p>
        <h1>Custom Bouquet Orders</h1>
        <p>Looking for something more personal? We create custom bouquets tailored to your occasion, style, and budget.</p>
        <p>Tell us what you're celebrating, the color palette you prefer, and the mood you want the arrangement to capture. We'll build something beautifully curated for your moment.</p>
        <div class="contact-list">
          <div class="social-btn-group">
            ${instagramActive ? `<a class="social-btn" href="${instagramUrl}" target="_blank" rel="noreferrer">${igIcon} DM us on Instagram</a>` : ''}
            <a class="social-btn" href="${whatsappUrl}" target="_blank" rel="noreferrer">${waIcon} WhatsApp us</a>
          </div>
          <p><strong>Phone:</strong> ${phoneNumber}</p>
          <p><strong>Delivery:</strong> ${serviceCitiesText}, same day for confirmed orders before 2pm</p>
        </div>
      </div>
      <form class="form-card" data-contact-form data-form-type="custom-order">
        <div class="form-status" data-contact-status aria-live="polite"></div>
        <label>Name<input name="name" type="text" placeholder="Your name" required></label>
        <label>Email<input name="email" type="email" placeholder="you@example.com"></label>
        <label>Phone<input name="phone" type="tel" placeholder="Phone number"></label>
        <label>Instagram or X handle <span class="form-label-hint">(optional — so we can reach you)</span><input name="instagram" type="text" placeholder="@yourhandle"></label>
        <label>Occasion<select name="occasion"><option>Birthday</option><option>Anniversary</option><option>Romantic</option><option>Celebration</option><option>Other</option></select></label>
        <label>Preferred colors<input name="colors" type="text" placeholder="Pink, white, purple"></label>
        <label>Budget<input name="budget" type="text" placeholder="e.g. ₦50,000"></label>
        <label>Tell us your vision<textarea name="message" rows="5" placeholder="Occasion, mood, color palette, anything that helps us create something perfect" required></textarea></label>
        <button class="btn btn-primary" type="submit" data-contact-submit>Send Custom Order Request</button>
        <p class="form-note">We'll confirm flower availability and get back to you soon.</p>
        <p class="form-note">We will respond to process your order and confirm flower availability. Thanks for your patronage.</p>
      </form>
    </main>
  `, 'custom-orders')
}

function deliveryPage() {
  return shell(`
    <main class="section container stack-page">
      <p class="eyebrow">Delivery</p>
      <h1>Delivery Information</h1>
      <p>We want your flowers to arrive beautifully and on time. Please review our delivery guidance before placing your order.</p>
      <div class="info-list">
        <div class="info-card" id="delivery-areas"><h3>Locations Served</h3><p>Bloomfield Flowers currently serves ${serviceCitiesText}, Nigeria.</p></div>
        <div class="info-card"><h3>Port Harcourt Delivery</h3><p>PH town, Old GRA, Eastern Bypass, Trans Amadi, Woji, and selected nearby areas are part of the Port Harcourt launch flow. Outskirts are confirmed before payment.</p></div>
        <div class="info-card" id="same-day"><h3>Same-Day Delivery</h3><p>Same-day delivery is available for confirmed orders placed before 2pm. Orders after that may roll into the next delivery window.</p></div>
        <div class="info-card"><h3>Delivery Confirmation</h3><p>Delivery details and fees are confirmed before payment. Standard delivery cutoff is 7pm.</p></div>
      </div>
      <div class="section-heading top-gap">
        <p class="eyebrow">Ordering</p>
        <h2>How ordering works</h2>
      </div>
      <div class="bullet-grid">
        <div class="bullet-card">Browse bouquet inspiration ${instagramActive ? 'on Instagram or ' : ''}on the shop page.</div>
        <div class="bullet-card">Add your favorites to your cart and check out securely online.</div>
        <div class="bullet-card">We'll confirm your delivery details and get your bouquet ready for delivery.</div>
      </div>
    </main>
  `, 'delivery')
}

function flowerCarePage() {
  return shell(`
    <main>
      <section class="section flower-care-hero flower-care-hero-polished">
        <div class="container flower-care-hero-grid">
          <div class="flower-care-copy">
            <p class="eyebrow">Flower care</p>
            <h1>Keep your Bloomfield bouquet fresh, soft, and beautiful for longer</h1>
            <p class="hero-copy">A little care goes a long way. These simple steps will help your flowers stay vibrant, hydrated, and gift-ready after delivery.</p>
            <div class="hero-highlights flower-care-pills">
              <div class="hero-highlight-pill">Fresh water matters</div>
              <div class="hero-highlight-pill">Trim stems regularly</div>
              <div class="hero-highlight-pill">Keep away from direct heat</div>
              <a class="hero-highlight-pill lily-jump-pill" href="#lily-care">Lily care guide &darr;</a>
            </div>
          </div>
          <div class="flower-care-hero-card flower-care-hero-card-polished">
            <img src="/images/optimized/flower-care.webp" alt="Bloomfield bouquet care inspiration" loading="lazy" decoding="async">
          </div>
        </div>
      </section>

      <section class="section container stack-page flower-care-content-polished">
        <div class="section-heading">
          <p class="eyebrow">Care essentials</p>
          <h2>The easiest way to help flowers last longer</h2>
        </div>
        <div class="info-list care-card-grid">
          ${careMoments.map((item) => `
            <article class="info-card care-card">
              <span class="care-step-dot"></span>
              <h3>${item.title}</h3>
              <p>${item.body}</p>
            </article>
          `).join('')}
        </div>
        <div class="flower-care-band top-gap">
          <div>
            <p class="eyebrow">Extra tips</p>
            <h2>Small details that make a difference</h2>
          </div>
          <div class="bullet-grid">
            <div class="bullet-card">Remove leaves below the water line to help prevent bacteria buildup.</div>
            <div class="bullet-card">Keep your bouquet away from direct sunlight, heat, and strong wind or air-conditioning.</div>
            <div class="bullet-card">Message Bloomfield Flowers on ${instagramActive ? 'Instagram' : 'WhatsApp'} if you want bouquet-specific care advice.</div>
          </div>
        </div>
      </section>

      ${lilyCareSection()}
    </main>
  `, 'flower-care')
}

function lilyCareSection() {
  const lilyProducts = lilyCare.productIds.map((pid) => products.find((p) => p.id === pid)).filter(Boolean)
  return `
      <section class="section lily-care" id="lily-care" aria-labelledby="lily-care-title">
        <div class="container lily-care-inner">
          <div class="section-heading lily-care-heading">
            <p class="eyebrow">Lily care guide</p>
            <h2 id="lily-care-title">Why your lilies arrive closed, and how to help them bloom</h2>
            <p>Lilies are some of the most striking and fragrant flowers we send, and the ones we get asked about most. Here is everything you need to know, from the day they arrive to their very last bloom.</p>
          </div>

          <div class="lily-why">
            <figure class="lily-why-visual">
              <img src="/images/products/ivory-ever-after/ivory-ever-after-01.webp" alt="Ivory Ever After bouquet with white lilies, some open and some still in green bud" loading="lazy" decoding="async">
              <figcaption>Closed green buds sit beside lilies that have already opened. They will all open over the next few days.</figcaption>
            </figure>
            <div class="lily-why-copy">
              <h3>Why we send lilies in bud</h3>
              <ul class="lily-reasons">
                ${lilyCare.reasons.map(([title, body]) => `
                  <li>
                    <span class="lily-check" aria-hidden="true"></span>
                    <div><strong>${title}</strong><p>${body}</p></div>
                  </li>
                `).join('')}
              </ul>
            </div>
          </div>

          <div class="lily-block">
            <h3>What to expect, day by day</h3>
            <ol class="lily-timeline">
              ${lilyCare.timeline.map(([day, title, body]) => `
                <li class="lily-timeline-item">
                  <span class="lily-day">${day}</span>
                  <strong>${title}</strong>
                  <p>${body}</p>
                </li>
              `).join('')}
            </ol>
            <p class="lily-note">Lilies open faster in a warm room and more slowly in air-conditioning. Both are completely normal.</p>
          </div>

          <div class="lily-block">
            <h3>Lily care, step by step</h3>
            <ol class="lily-steps">
              ${lilyCare.steps.map(([title, body]) => `
                <li class="info-card lily-step">
                  <strong>${title}</strong>
                  <p>${body}</p>
                </li>
              `).join('')}
            </ol>
          </div>

          <div class="lily-block lily-pollen">
            <div class="info-card">
              <p class="eyebrow">Pollen</p>
              <h3>Why and how to remove lily pollen</h3>
              <p>The orange tips at the centre of each flower (the anthers) carry pollen that stains petals, tablecloths, clothes and skin. Removing them keeps the blooms clean and can help each flower last a little longer.</p>
              <p>As each flower opens, gently pinch the anthers off with a tissue or tweezers before they turn fuzzy and powdery, and drop them straight in the bin. It doesn’t harm the flower or its scent.</p>
            </div>
            <div class="info-card">
              <p class="eyebrow">Accidents happen</p>
              <h3>Got pollen on something?</h3>
              <p><strong>Don’t rub it and don’t wet it first</strong>, as both push the pollen deeper into the fibres.</p>
              <p>Dab the stain with sticky tape, using a fresh piece each time, until no more pollen lifts off. Then leave the fabric in direct sunlight for a few hours, which fades what is left, before washing it as normal. On petals, brush pollen away gently with a dry tissue.</p>
            </div>
          </div>

          <aside class="lily-pet-callout" aria-label="Pet safety">
            <span class="lily-pet-icon" aria-hidden="true">!</span>
            <div>
              <h3>Lilies and cats don’t mix</h3>
              <p>Every part of a lily is highly toxic to cats, including the pollen and the vase water, and even a tiny amount can cause serious kidney damage. If there is a cat at home, keep lilies well out of reach, or ask us for a lily-free bouquet when you order. If you think a cat has touched or eaten any part of a lily, contact a vet straight away. Lilies can also upset a dog’s stomach, so keep them away from dogs and small children too.</p>
              <p><strong>Sending lilies as a gift?</strong> If the person you are sending to has a cat, please choose a lily-free bouquet instead.</p>
              <a class="text-link" href="/custom-orders">Request a lily-free bouquet</a>
            </div>
          </aside>

          <div class="lily-block">
            <h3>Arranging lilies in your own vase</h3>
            <p class="lily-block-intro">If you take your lilies out of their wrapping, this simple layered arrangement shows off every bloom.</p>
            <ol class="lily-steps">
              ${lilyCare.arranging.map(([title, body]) => `
                <li class="info-card lily-step">
                  <strong>${title}</strong>
                  <p>${body}</p>
                </li>
              `).join('')}
            </ol>
          </div>

          <div class="lily-block">
            <h3>Lily questions we hear often</h3>
            <div class="lily-faq">
              ${lilyCare.faqs.map(([q, a]) => `
                <details class="lily-faq-item">
                  <summary>${q}</summary>
                  <p>${a}</p>
                </details>
              `).join('')}
            </div>
          </div>

          ${lilyProducts.length ? `
          <div class="lily-block lily-shop">
            <div class="lily-shop-head">
              <h3>Bouquets with lilies</h3>
              <p>Still have a question? <a class="text-link" href="${instagramActive ? instagramUrl : whatsappUrl}" target="_blank" rel="noreferrer">${instagramActive ? 'Send us a DM on Instagram' : 'Message us on WhatsApp'}</a>.</p>
            </div>
            <div class="lily-shop-grid">
              ${lilyProducts.map((p) => `
                <a class="lily-shop-card" href="/product/${p.id}">
                  ${cardImageTag(p.image, esc(p.name))}
                  <span>${p.name}</span>
                </a>
              `).join('')}
            </div>
          </div>
          ` : ''}
        </div>
      </section>
  `
}

function contactPage() {
  return shell(`
    <main class="section container split-page">
      <div>
        <p class="eyebrow">Contact</p>
        <h1>Contact Bloomfield Flowers</h1>
        <p>We'd love to help you find the perfect bouquet for your moment. Reach out for questions, custom orders, or delivery inquiries.</p>
        <div class="contact-list">
          <div class="social-btn-group">
            <a class="social-btn" href="mailto:${emailAddress}">${emailIcon} ${emailAddress}</a>
            <a class="social-btn" href="${whatsappUrl}" target="_blank" rel="noreferrer">${waIcon} ${phoneNumber}</a>
            ${socialFollowButtons()}
          </div>
          <p class="contact-hours"><strong>Business Hours:</strong> ${businessHours}</p>
        </div>
      </div>
      <form class="form-card" data-contact-form>
        <div class="form-status" data-contact-status aria-live="polite"></div>
        <label>Name<input name="name" type="text" placeholder="Your name" required></label>
        <label>Email<input name="email" type="email" placeholder="you@example.com"></label>
        <label>Instagram or X handle <span class="form-label-hint">(optional — so we can reach you)</span><input name="instagram" type="text" placeholder="@yourhandle"></label>
        <label>Message<textarea name="message" rows="6" placeholder="How can we help?" required></textarea></label>
        <button class="btn btn-primary" type="submit" data-contact-submit>Send Message</button>
        <p class="form-note">We'll respond as soon as possible, usually within a few hours.</p>
      </form>
    </main>
  `, 'contact')
}

function cartPage() {
  const city = getCartCity()
  const items = cartDetailed(city)
  return shell(`
    <main class="section container split-page cart-layout${getCart().length ? ' has-sticky-bar' : ''}">
      <div>
        <p class="eyebrow">Cart</p>
        <h1>Your Cart</h1>
        ${items.length ? items.map((item) => `
          <div class="cart-item-card">
            <a class="cart-item-thumb" href="/product/${item.product.id}" aria-label="View ${esc(item.product.name)}">
              ${cardImageTag(item.product.image, '')}
            </a>
            <div class="cart-item-info">
              <p class="product-category">${item.product.category}</p>
              <h3><a class="cart-item-name" href="/product/${item.product.id}">${item.product.name}</a></h3>
              <p>${item.available ? `${naira.format(item.unitPrice)} each` : `Not available in ${esc(city)}`}</p>
              ${item.addOns.length ? `<p class="cart-item-addons">${esc(addOnSummaryText(item.addOns))}</p>` : ''}
            </div>
            <div class="qty-controls">
              <button type="button" data-qty="minus" data-id="${item.key}">−</button>
              <span>${item.qty}</span>
              <button type="button" data-qty="plus" data-id="${item.key}">+</button>
            </div>
            <strong data-cart-item-total="${item.key}">${item.available ? naira.format(item.subtotal) : '-'}</strong>
          </div>
        `).join('') : '<div class="empty-state"><h3>Your cart is empty</h3><p>Add a bouquet to get started.</p><a class="btn btn-primary" href="/shop">Continue Shopping</a></div>'}
      </div>
      <aside class="summary-card summary-card-emphasis">
        <h3>Order Summary</h3>
        <div class="cart-city-row">
          <label class="cart-city-label" for="cart-city-select">Delivery city</label>
          <select id="cart-city-select" data-cart-city class="cart-city-select">
            ${cityOptions(city)}
          </select>
        </div>
        <p>Items: ${cartCount()}</p>
        <p class="summary-total" data-cart-subtotal>Subtotal: ${naira.format(cartTotal(city))}</p>
        <p class="summary-note">Delivery fee is calculated at checkout based on your area.</p>
        <div class="summary-actions">
          <a class="btn btn-primary" href="/checkout">Proceed to Checkout</a>
        </div>
        <p class="form-note cart-dm-note">Have a question before ordering? <a href="${instagramActive ? instagramUrl + '?hl=en' : whatsappUrl}" target="_blank" rel="noreferrer">${instagramActive ? 'Message us on Instagram' : 'Message us on WhatsApp'}</a></p>
      </aside>
      ${items.length ? `
      <div class="cart-sticky-bar" data-cart-sticky-bar>
        <div class="cart-sticky-total">
          <span>${cartCount()} ${cartCount() === 1 ? 'item' : 'items'}</span>
          <strong>${naira.format(cartTotal(city))}</strong>
        </div>
        <a class="btn btn-primary" href="/checkout">Checkout</a>
      </div>` : ''}
    </main>
  `, 'cart')
}

function checkoutPage() {
  const draft = getCheckoutDraft()
  const isPickup = (draft.deliveryMethod || 'delivery') === 'pickup'
  const city = draft.city || getCartCity() || 'Lagos'
  const items = cartDetailed(city)
  const deliveryFee = deliveryFeeSummary(city, draft.area, isPickup)
  const subtotal = cartTotal(city)
  return shell(`
    <main class="section container split-page">
      <form class="form-card checkout-form-card" data-checkout-form>
        <p class="eyebrow">Checkout</p>
        <h1>Secure checkout</h1>
        <p class="form-intro">Complete your details and we'll take care of the rest.</p>
        <label>Full name<input name="fullName" type="text" placeholder="Customer full name" value="${esc(draft.fullName || '')}" required></label>
        <label>Email<input name="email" type="email" placeholder="you@example.com" value="${esc(draft.email || '')}" required></label>
        <label>Phone<input name="phone" type="tel" inputmode="tel" placeholder="Phone number" value="${esc(draft.phone || '')}" required>
          <span class="field-warning" data-phone-warning="phone" hidden>Nigerian phone numbers are at most 14 characters — e.g. 0801 234 5678 or +234 801 234 5678.</span>
        </label>
        <label>Recipient name<input name="recipientName" type="text" placeholder="Who is receiving the bouquet?" value="${esc(draft.recipientName || '')}"></label>
        <label>Recipient phone<input name="recipientPhone" type="tel" inputmode="tel" placeholder="Recipient phone number" value="${esc(draft.recipientPhone || '')}">
          <span class="field-warning" data-phone-warning="recipientPhone" hidden>Nigerian phone numbers are at most 14 characters — e.g. 0801 234 5678 or +234 801 234 5678.</span>
        </label>
        <div class="delivery-method-toggle" role="group" aria-label="Delivery method">
          <label class="method-option${!isPickup ? ' is-selected' : ''}">
            <input type="radio" name="deliveryMethod" value="delivery" ${!isPickup ? 'checked' : ''}>
            <span>Delivery</span>
          </label>
          <label class="method-option${isPickup ? ' is-selected' : ''}">
            <input type="radio" name="deliveryMethod" value="pickup" ${isPickup ? 'checked' : ''}>
            <span>Pick up</span>
          </label>
        </div>
        <label>City<select name="city" required>${cityOptions(city)}</select></label>
        <div data-delivery-fields${isPickup ? ' class="hidden"' : ''}>
          <label>Delivery address<input name="address" type="text" placeholder="Street address" value="${esc(draft.address || '')}" required ${isPickup ? 'disabled' : ''}></label>
          <label>Area / district<input name="area" type="text" list="delivery-area-suggestions" autocomplete="off" placeholder="Start typing, then pick your area from the list" value="${esc(draft.area || '')}" required ${isPickup ? 'disabled' : ''}></label>
          <datalist id="delivery-area-suggestions" data-area-suggestions>${areaSuggestionOptions(city)}</datalist>
          <div class="delivery-fee-display" data-delivery-fee-display>
            ${renderDeliveryFeeContent(draft.city, draft.area)}
          </div>
          <label>Delivery notes<textarea name="deliveryNotes" rows="3" placeholder="Gate code or access instructions" maxlength="500" ${isPickup ? 'disabled' : ''}>${esc(draft.deliveryNotes || '')}</textarea></label>
        </div>
        <div data-pickup-fields${!isPickup ? ' class="hidden"' : ''}>
          <div class="pickup-info-box">
            <p><strong>Pick up from our studio</strong></p>
            <p>We'll confirm the exact pickup address and your collection time via WhatsApp once your order is placed.</p>
            <a href="${whatsappUrl}" target="_blank" rel="noreferrer" class="pickup-whatsapp-link">WhatsApp us: ${phoneNumber}</a>
          </div>
        </div>
        <label>Preferred date <span class="form-label-hint">(day / month / year)</span><input name="deliveryDate" type="date" min="${deliveryMinDate()}" max="${deliveryMaxDate()}" value="${esc(draft.deliveryDate || '')}" required></label>
        ${phSameDayNotice(isPhSameDayDelivery(city, draft.deliveryMethod || 'delivery', draft.deliveryDate))}
        <label>Preferred time<select name="deliveryTime" data-delivery-time-select required><option value="" disabled${!draft.deliveryTime ? ' selected' : ''}>Select a time</option>${deliveryTimeOptions(draft.deliveryTime || '', draft.deliveryDate || '')}</select></label>
        <label>Card message<textarea name="cardMessage" rows="3" placeholder="Add a note for the recipient" maxlength="500">${esc(draft.cardMessage || '')}</textarea></label>
        <div class="coupon-row">
          <input name="couponCode" type="text" placeholder="${promoCampaignPhase() === 'live' ? `Promo code (e.g. ${promoCampaign.code})` : 'Promo code'}" data-coupon-input autocomplete="off" style="text-transform:uppercase">
          <button type="button" class="btn btn-secondary btn-sm" data-apply-coupon>Apply</button>
        </div>
        <div class="coupon-status" data-coupon-status aria-live="polite"></div>
        <div class="form-status" data-checkout-status aria-live="polite"></div>
        <div class="checkout-actions">
          <button class="btn btn-primary btn-pay" type="submit" data-checkout-submit>${items.length ? 'Pay Securely' : 'Add items to continue'}</button>
          <a class="btn btn-secondary" href="/cart">Back to Cart</a>
        </div>
        <div class="payment-methods-strip">
          <span class="payment-method-badge">Card</span>
          <span class="payment-method-badge">Bank Transfer</span>
          <span class="payment-method-badge">USSD</span>
          <span class="payment-method-badge">Transfer</span>
        </div>
      </form>
      <aside class="summary-card summary-card-emphasis">
        <h3>Order Summary</h3>
        ${items.length ? `<div class="checkout-line-items">${items.map((item) => `<div class="checkout-line-item"><span>${esc(item.product.name)}${item.addOns.length ? ` (${esc(addOnSummaryText(item.addOns))})` : ''} × ${item.qty}</span><strong data-checkout-item-total="${item.key}">${naira.format(item.subtotal)}</strong></div>`).join('')}</div>` : '<p>No items yet.</p>'}
        <p class="summary-total">Subtotal: <span data-checkout-subtotal>${naira.format(subtotal)}</span></p>
        <p data-discount-line${appliedDiscount ? '' : ' class="hidden"'} style="color:#C27E8C;font-weight:600">Discount (<span data-discount-code-label>${appliedDiscount?.code || ''}</span>): -<span data-discount-amount>${naira.format(discountAmount())}</span></p>
        <p>Delivery: <span data-checkout-delivery>${renderCheckoutDeliveryText(deliveryFee)}</span></p>
        <p class="summary-total">Total: <span data-checkout-total>${renderCheckoutTotalText(subtotal, deliveryFee)}</span></p>
        <p class="summary-note">You'll be redirected to a secure payment page. Once payment is confirmed, we'll contact you to ${isPickup ? 'arrange your pickup' : 'arrange delivery'}.</p>
      </aside>
    </main>
  `, 'checkout')
}

function checkoutCompletePage() {
  const transactionRef = getTransactionRefFromUrl()
  return shell(`
    <main class="section container split-page checkout-complete-layout">
      <section class="form-card checkout-form-card">
        <p class="eyebrow">Payment status</p>
        <h1 data-payment-title>${transactionRef ? 'Checking your payment' : 'Payment reference missing'}</h1>
        <div class="form-status form-status-persistent ${transactionRef ? 'form-status-working' : 'form-status-error'}" data-payment-status aria-live="polite">
          ${transactionRef
            ? 'We\'re confirming your payment — this only takes a moment. Please don\'t close this page.'
            : `We could not verify the payment — no transaction reference was found. Please contact us on ${contactVia} if you completed a payment.`}
        </div>
        ${transactionRef ? `<p class="form-note">Reference: <strong>${esc(transactionRef)}</strong></p>` : ''}
        <div class="checkout-actions">
          ${transactionRef ? '<button class="btn btn-primary" type="button" data-payment-retry hidden>Check payment again</button>' : ''}
          <a class="btn btn-primary" href="/shop">Continue Shopping</a>
          <a class="btn btn-secondary" href="${whatsappUrl}" target="_blank" rel="noreferrer">WhatsApp us</a>
        </div>
      </section>
      <aside class="summary-card summary-card-emphasis checkout-complete-next-steps">
        <h3>What happens next</h3>
        <div class="checkout-next-steps-grid">
          <div class="bullet-card checkout-next-step"><p>We'll confirm your order and check flower availability for your bouquet.</p></div>
          <div class="bullet-card checkout-next-step"><p>We'll contact you on ${contactVia} to confirm your delivery window.</p></div>
          <div class="bullet-card checkout-next-step"><p>Your bouquet is beautifully prepared and delivered with care on the agreed day.</p></div>
        </div>
        <p class="summary-note checkout-complete-contact-note">Questions? <a href="${whatsappUrl}" target="_blank" rel="noreferrer">WhatsApp us</a>${instagramActive ? ` or <a href="${instagramUrl}?hl=en" target="_blank" rel="noreferrer">message us on Instagram</a>` : ''} — we respond quickly.</p>
      </aside>
    </main>
  `, 'checkout-complete')
}

function termsPage() {
  return shell(`
    <main class="section container stack-page legal-page">
      <p class="eyebrow">Legal</p>
      <h1>Terms &amp; Conditions</h1>
      <p class="legal-intro">Please read these terms carefully before placing an order with Bloomfield Flowers. By completing a purchase you confirm that you have read, understood, and agreed to the following.</p>

      <h2>1. About Bloomfield Flowers</h2>
      <p>Bloomfield Flowers is a luxury floral gifting brand based in Nigeria, serving ${serviceCitiesText}. We create bespoke bouquets and floral arrangements for romance, birthdays, anniversaries, and celebrations.</p>

      <h2>2. Orders</h2>
      <p>All orders are subject to flower availability. Placing an order and completing payment does not constitute a guaranteed acceptance until we have confirmed availability with you. We will contact you via ${contactVia} within a reasonable time after your order is placed to confirm details.</p>
      <p>We reserve the right to cancel any order and issue a full refund if we are unable to fulfil it due to stock unavailability or circumstances beyond our control.</p>

      <h2>3. Pricing</h2>
      <p>All prices are displayed in Nigerian Naira (₦) and are inclusive of applicable taxes. Delivery fees are calculated at checkout based on your delivery location. Prices may vary by city — Lagos, Abuja, and Port Harcourt pricing may differ for the same arrangement.</p>
      <p>We reserve the right to update prices at any time. The price displayed at the time of checkout is the price you will be charged.</p>

      <h2>4. Payment</h2>
      <p>Payment is processed securely via Squad (a PCI-compliant payment platform). We accept card payments, bank transfers, and USSD. Payment must be completed in full before your order is prepared.</p>

      <h2>5. Delivery</h2>
      <p><strong>Delivery method:</strong> We use third-party dispatch riders (including but not limited to Bolt and Uber) for deliveries across ${serviceCitiesText}. Delivery is kerbside — our rider will bring your order to the front of the delivery address. We are unable to enter gated communities, office blocks, or residential buildings without prior arrangement.</p>
      <p><strong>Kerbside delivery:</strong> The recipient or a designated person must be available at the kerbside to receive the order at the agreed time. Bloomfield Flowers is not responsible for delays arising from the recipient being unavailable.</p>
      <p><strong>Delivery window:</strong> Deliveries are made Monday–Saturday between 10am and 6pm, and on Sundays between 1pm and 4pm. Same-day delivery is available for orders confirmed before 2pm (subject to availability). Delivery times are estimates and may be affected by traffic or unforeseen circumstances.</p>
      <p><strong>Customer responsibility:</strong> It is your responsibility to ensure that the recipient's address, phone number, and availability are correct. Bloomfield Flowers is not liable for failed deliveries caused by incorrect information provided by the customer.</p>

      <h2>6. Redelivery</h2>
      <p>If a delivery attempt fails because the recipient is unavailable or the address provided is incorrect, a redelivery fee will apply. The redelivery fee will be communicated to you before a second attempt is made.</p>

      <h2>7. Refunds &amp; Cancellations</h2>
      <p>Due to the perishable nature of fresh flowers, <strong>we do not offer refunds once an order has been prepared</strong>. If you need to cancel, please contact us via ${contactVia} as soon as possible. Cancellations received before bouquet preparation has begun may be eligible for a full refund at our discretion.</p>
      <p>If your flowers arrive in a condition that does not meet a reasonable standard of quality, please photograph them and contact us within 2 hours of delivery. We will review each case individually and, where appropriate, offer a replacement or store credit.</p>

      <h2>8. Substitutions</h2>
      <p>We source the freshest seasonal flowers available. In rare cases where a specific flower in an arrangement is unavailable, we reserve the right to substitute it with a bloom of equal or greater value that maintains the overall aesthetic and spirit of the arrangement. We will make reasonable efforts to notify you before making significant substitutions.</p>

      <h2>9. Force Majeure</h2>
      <p>Bloomfield Flowers is not liable for failure to perform obligations where such failure results from circumstances beyond our reasonable control, including but not limited to natural disasters, strikes, severe weather, supply disruptions, or government restrictions.</p>

      <h2>10. Photography &amp; Social Media</h2>
      <p>We may photograph or video our arrangements before or during delivery for use on our social media channels (Instagram, etc.). By placing an order, you consent to this use unless you specifically request otherwise in your order notes. We will never share photographs that include individuals without their explicit consent.</p>

      <h2>11. Intellectual Property</h2>
      <p>All content on the Bloomfield Flowers website — including images, text, designs, and branding — is the intellectual property of Bloomfield Flowers. You may not reproduce, distribute, or use our content without prior written permission.</p>

      <h2>12. Data &amp; Privacy</h2>
      <p>We use the personal data you submit to fulfil your order and communicate with you. Optional analytics and advertising tools are controlled separately through Cookie settings. Please see our <a href="/privacy">Privacy Policy</a> for details about our data use and your rights.</p>

      <h2>13. Governing Law</h2>
      <p>These terms are governed by the laws of the Federal Republic of Nigeria. Any disputes shall be subject to the exclusive jurisdiction of Nigerian courts.</p>

      <h2>14. Contact Us</h2>
      <p>If you have any questions about these terms, please contact us:</p>
      <ul>
        ${instagramFollow ? `<li>Instagram: <a href="${instagramUrl}" target="_blank" rel="noreferrer">@${instagramHandle}</a></li>` : ''}
        <li>Email: <a href="mailto:${emailAddress}">${emailAddress}</a></li>
        <li>WhatsApp: <a href="${whatsappUrl}" target="_blank" rel="noreferrer">${phoneNumber}</a></li>
        <li>TikTok: <a href="${tiktokUrl}" target="_blank" rel="noreferrer">@${tiktokHandle}</a></li>
        <li>X: <a href="${xUrl}" target="_blank" rel="noreferrer">@${xHandle}</a></li>
      </ul>

      <p class="legal-updated">Last updated: June 2025</p>
    </main>
  `, 'terms')
}

function privacyPage() {
  return shell(`
    <main class="section container stack-page legal-page">
      <p class="eyebrow">Legal</p>
      <h1>Privacy Policy</h1>
      <p class="legal-intro">Bloomfield Flowers is committed to protecting your personal data and respecting your privacy. This policy explains what data we collect, how we use it, and your rights under the Nigeria Data Protection Regulation (NDPR).</p>

      <h2>1. Data We Collect</h2>
      <p>When you place an order or contact us, we may collect:</p>
      <ul>
        <li>Your name and the recipient's name</li>
        <li>Email address and phone number</li>
        <li>Delivery address</li>
        <li>Order details (items, quantities, amounts)</li>
        <li>Any messages or notes included with your order</li>
      </ul>

      <h2>2. How We Use Your Data</h2>
      <p>We use your personal data to:</p>
      <ul>
        <li>Process and fulfil your order</li>
        <li>Contact you about delivery arrangements</li>
        <li>Respond to enquiries</li>
        <li>Comply with legal obligations</li>
      </ul>
      <p>We do not sell or rent your personal data. If you allow analytics or marketing cookies, usage and advertising data is shared with the corresponding providers described below. Optional tracking is not required to shop or place an order.</p>

      <h2>3. Data Storage</h2>
      <p>Order data is stored securely in our database. Payment processing is handled by Squad, a PCI-compliant payment platform — we do not store card details. We retain order records for a period necessary to fulfil our legal and operational obligations.</p>

      <h2>4. Your Rights</h2>
      <p>Under the NDPR, you have the right to:</p>
      <ul>
        <li>Access the personal data we hold about you</li>
        <li>Request correction of inaccurate data</li>
        <li>Request deletion of your data (subject to legal retention requirements)</li>
        <li>Withdraw consent where processing is consent-based</li>
      </ul>
      <p>To exercise any of these rights, contact us via the details below.</p>

      <h2>5. Cookies</h2>
      <p>Essential browser storage keeps your basket, checkout details and cookie choices working. You can shop and pay without accepting optional cookies. We remember your cookie choice for up to 180 days where browser storage is available.</p>
      <p>With your permission, Google Analytics, Microsoft Clarity and Vercel Analytics help us understand site use. Separately, optional Meta Pixel and Google Ads marketing cookies help us measure advertising and understand visits from our ads. These tools do not load until you allow their category.</p>
      <p>Choose Accept all, Reject optional or Choose cookies in the banner. Use the Cookie settings button at any time to change or withdraw consent. Turning optional tracking off refreshes the page to stop loaded tools and removes accessible first-party analytics or marketing cookies without clearing your basket. Third-party cookies are also managed through your browser settings. If a choice cannot be saved, optional tracking stays off.</p>
      <p>Google Fonts are loaded via Google's CDN, which may involve data processing by Google. Payment processing and the information you submit for an order are separate from optional tracking.</p>

      <h2>6. Third-Party Services</h2>
      <p>We use third-party services for payment processing, website hosting and secure data storage. If you allow optional tracking, the providers listed above also receive usage or advertising data under their own privacy policies. Declining optional tracking does not prevent you from placing an order.</p>

      <h2>7. Contact</h2>
      <p>For any privacy-related enquiries:</p>
      <ul>
        <li>Email: <a href="mailto:${emailAddress}">${emailAddress}</a></li>
        <li>WhatsApp: <a href="${whatsappUrl}" target="_blank" rel="noreferrer">${phoneNumber}</a></li>
        <li>TikTok: <a href="${tiktokUrl}" target="_blank" rel="noreferrer">@${tiktokHandle}</a></li>
        <li>X: <a href="${xUrl}" target="_blank" rel="noreferrer">@${xHandle}</a></li>
      </ul>

      <p class="legal-updated">Cookie and tracking information updated: 18 November 2026</p>
    </main>
  `, 'privacy')
}

function setPageMeta(title, description) {
  document.title = title ? `${title} | Bloomfield Flowers` : 'Bloomfield Flowers — Premium Bouquets in Nigeria'
  const ogTitle = document.querySelector('meta[property="og:title"]')
  const ogDesc = document.querySelector('meta[property="og:description"]')
  if (ogTitle) ogTitle.setAttribute('content', document.title)
  if (description && ogDesc) ogDesc.setAttribute('content', description)
  const url = SITE_URL + (location.pathname === '/' ? '' : location.pathname.replace(/\/+$/, ''))
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', url)
  document.querySelector('meta[property="og:url"]')?.setAttribute('content', url)
  const privatePage = ['cart', 'checkout', 'checkout-complete'].includes(checkoutResultState())
  document.querySelector('meta[name="robots"]')?.setAttribute('content', privatePage ? 'noindex, follow' : 'index, follow, noarchive')
}

function router(route = checkoutResultState()) {
  if (route.startsWith('product/')) {
    const pid = route.slice('product/'.length)
    const p = products.find((x) => x.id === pid)
    if (p) setPageMeta(p.name, p.description)
    else setPageMeta('Bouquet Not Found')
    return productPage(pid)
  }

  switch (route) {
    case 'shop': {
      const occasion = new URLSearchParams(location.search).get('occasion')
      if (occasion && shopOccasionTabs.some((tab) => tab.value === occasion)) shopOccasionFilter = occasion
      const price = new URLSearchParams(location.search).get('price')
      if (price && shopPriceFilters[price]) shopPriceFilter = price
      setPageMeta('Shop Bouquets', 'Explore beautifully curated bouquets for birthdays, anniversaries, romantic gestures, and celebrations.')
      return shopPage()
    }
    case 'about':
      setPageMeta('About Us', 'Bloomfield Flowers is a Nigeria-based floral studio creating beautifully curated bouquets for meaningful moments across Lagos, Abuja, and Port Harcourt.')
      return aboutPage()
    case 'custom-orders':
      setPageMeta('Custom Orders', 'Request a bespoke bouquet tailored to your special moment — any colour, size, or style.')
      return customOrdersPage()
    case 'delivery':
      setPageMeta('Delivery Information', 'Delivery zones, fees, and timing for Lagos, Abuja, and Port Harcourt.')
      return deliveryPage()
    case 'flower-care':
      setPageMeta('Flower Care Tips', 'How to care for your Bloomfield bouquet and keep it fresh for longer, plus our lily care guide: why lilies arrive in bud, removing pollen and keeping pets safe.')
      return flowerCarePage()
    case 'contact':
      setPageMeta('Contact Us', `Reach Bloomfield Flowers via ${instagramActive ? 'WhatsApp, Instagram, or email' : 'WhatsApp or email'}.`)
      return contactPage()
    case 'cart':
      setPageMeta('Your Cart')
      return cartPage()
    case 'checkout':
      setPageMeta('Checkout')
      return checkoutPage()
    case 'checkout-complete':
      setPageMeta('Order Confirmed')
      return checkoutCompletePage()
    case 'terms':
      setPageMeta('Terms & Conditions')
      return termsPage()
    case 'privacy':
      setPageMeta('Privacy Policy')
      return privacyPage()
    default:
      setPageMeta(null, 'Premium bouquets delivered in Lagos, Abuja, and Port Harcourt. Order online for birthdays, anniversaries, romance, and every special moment.')
      return homePage()
  }
}

async function handleCheckoutSubmit(event) {
  event.preventDefault()
  const form = event.currentTarget
  const status = form.querySelector('[data-checkout-status]')
  const submit = form.querySelector('[data-checkout-submit]')
  const formData = new FormData(form)
  const draft = Object.fromEntries(formData.entries())
  saveCheckoutDraft(draft)

  if (submit.disabled) return

  if (!cartCount()) {
    status.textContent = 'Your cart is empty. Add bouquets before checkout.'
    status.className = 'form-status form-status-error'
    return
  }

  const unavailableItems = cartDetailed(draft.city).filter((item) => !item.available)
  if (unavailableItems.length) {
    status.textContent = `${unavailableItems.map((item) => item.product.name).join(', ')} ${unavailableItems.length === 1 ? 'is' : 'are'} not available in ${draft.city}. Please update your cart city or remove the item before checkout.`
    status.className = 'form-status form-status-error'
    return
  }

  if (syncPhSameDayNotice(form)) {
    status.textContent = `Same-day delivery in Port Harcourt can only be booked by phone, ${contactVia}. Please choose tomorrow or later to pay online.`
    status.className = 'form-status form-status-error'
    status.dataset.reason = 'ph-same-day'
    form.querySelector('[data-ph-same-day-notice]')?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    return
  }

  if (!isValidNigerianPhone(draft.phone)) {
    status.textContent = 'Please enter a valid Nigerian phone number (11 digits, e.g. 0801 234 5678, or +234 followed by 10 digits).'
    status.className = 'form-status form-status-error'
    return
  }

  if (draft.recipientPhone && !isValidNigerianPhone(draft.recipientPhone)) {
    status.textContent = 'Please enter a valid Nigerian recipient phone number (11 digits, e.g. 0801 234 5678, or +234 followed by 10 digits).'
    status.className = 'form-status form-status-error'
    return
  }

  const payload = {
    customer: {
      fullName: draft.fullName,
      email: draft.email,
      phone: draft.phone,
      recipientName: draft.recipientName,
      recipientPhone: draft.recipientPhone,
    },
    delivery: {
      method: draft.deliveryMethod || 'delivery',
      city: draft.city,
      area: draft.area,
      address: draft.address,
      deliveryDate: draft.deliveryDate,
      deliveryTime: draft.deliveryTime,
      cardMessage: draft.cardMessage,
      deliveryNotes: draft.deliveryNotes,
    },
    items: getCart(),
    discountCode: appliedDiscount?.code || null,
  }

  submit.disabled = true
  status.textContent = 'Opening secure checkout…'
  status.className = 'form-status form-status-working'

  // Reuse an existing checkout session if it was created in the last 5 minutes
  const existingDraft = getCheckoutDraft()
  const pending = existingDraft._pendingCheckout
  if (pending?.url && pending?.ts && pending.discountCode === (appliedDiscount?.code || null) && (Date.now() - pending.ts) < 5 * 60 * 1000) {
    status.textContent = 'Redirecting to payment page…'
    window.location.href = pending.url
    return
  }

  try {
    const response = await fetch('/api/checkout/initiate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    const contentType = response.headers.get('content-type') || ''
    const raw = await response.text()
    let result = {}

    if (contentType.includes('application/json')) {
      result = raw ? JSON.parse(raw) : {}
    } else if (!response.ok || raw.startsWith('<!doctype html>') || raw.includes('export default async function handler')) {
      throw new Error('Checkout requires the Vercel server runtime. For local testing, run this site with `npx vercel dev` instead of plain `npm run dev`.')
    }

    if (!response.ok || !result.checkoutUrl) {
      throw new Error(result.error || 'Unable to start checkout. Please try again.')
    }

    // Store the checkout URL so re-clicks reuse it instead of creating a new transaction
    saveCheckoutDraft({ ...getCheckoutDraft(), _pendingCheckout: { url: result.checkoutUrl, ref: result.transactionRef, discountCode: appliedDiscount?.code || null, ts: Date.now() } })
    status.textContent = 'Redirecting to payment page…'
    window.location.href = result.checkoutUrl
  } catch (error) {
    submit.disabled = false
    const msg = String(error.message || '')
    const isNetwork = msg.toLowerCase().includes('fetch') || msg.toLowerCase().includes('network') || msg.toLowerCase().includes('failed to fetch')
    status.textContent = isNetwork
      ? 'Network error — please check your connection and try again.'
      : msg || 'Unable to start checkout. Please try again.'
    status.className = 'form-status form-status-error'
  }
}

async function verifyReturnedPayment(retryCount = 0) {
  const target = document.querySelector('[data-payment-status]')
  const titleEl = document.querySelector('[data-payment-title]')
  const transactionRef = getTransactionRefFromUrl()
  if (!target || !transactionRef) return
  if (target.classList.contains('form-status-success') || target.classList.contains('form-status-error')) return

  try {
    const response = await fetch(`/api/checkout/verify?transaction_ref=${encodeURIComponent(transactionRef)}`)
    const result = await response.json().catch(() => ({}))
    if (!target.isConnected) return

    if (!response.ok) {
      throw new Error(result.error || 'Verification failed.')
    }

    const paymentState = returnedPaymentState(result, transactionRef)
    const ref = transactionRef

    if (paymentState === 'success') {
      const paidDraft = getCheckoutDraft()
      const feePending = (paidDraft.deliveryMethod || 'delivery') !== 'pickup' && Boolean(paidDraft.area) && !lookupDeliveryFee(paidDraft.city, paidDraft.area).fee
      if (titleEl) titleEl.textContent = 'Order confirmed!'
      target.textContent = feePending
        ? `Payment received for your bouquet (ref: ${ref}). Your delivery area isn't on our standard list, so the delivery fee wasn't included. We'll contact you on ${contactVia} shortly to confirm the delivery fee before we dispatch. Thank you for choosing Bloomfield Flowers!`
        : `Payment received (ref: ${ref}). We'll reach out on ${contactVia} shortly to confirm your delivery. Thank you for choosing Bloomfield Flowers!`
      target.className = 'form-status form-status-persistent form-status-success'
      const purchasedCity = getCheckoutDraft().city || 'Abuja'
      const purchaseValue = checkoutGrandTotal(purchasedCity)
      const purchasedIds = getCart().map((item) => item.id)
      if (purchaseValue > 0) {
        trackPixelEvent('Purchase', { value: purchaseValue, currency: 'NGN', content_ids: purchasedIds, content_type: 'product' })
        window.BloomfieldConsent?.adsConversion('purchase', { value: purchaseValue, currency: 'NGN', transaction_id: ref })
      }
      saveCart([])
      localStorage.removeItem('bloomfield-checkout-draft')
      const badge = document.querySelector('.cart-badge')
      if (badge) badge.textContent = ''
    } else if (paymentState === 'failed' || paymentState === 'fail') {
      const d = getCheckoutDraft(); delete d._pendingCheckout; saveCheckoutDraft(d)
      if (titleEl) titleEl.textContent = 'Payment unsuccessful'
      target.textContent = `Your payment was not completed. Your cart is saved — please return to checkout and try again, or contact us on ${contactVia} if you need help.`
      target.className = 'form-status form-status-persistent form-status-error'
    } else if (paymentState === 'abandoned') {
      const d = getCheckoutDraft(); delete d._pendingCheckout; saveCheckoutDraft(d)
      if (titleEl) titleEl.textContent = 'Payment not completed'
      target.textContent = "It looks like the payment was not completed. No worries — your cart is still saved when you're ready."
      target.className = 'form-status form-status-persistent form-status-error'
    } else if (paymentState === 'pending' || !paymentState) {
      if (retryCount < 4) {
        if (titleEl) titleEl.textContent = 'Confirming your payment…'
        target.textContent = `Almost there — your payment is being confirmed (ref: ${ref}). Hang tight, this usually takes a few seconds.`
        target.className = 'form-status form-status-persistent form-status-working'
        setTimeout(() => verifyReturnedPayment(retryCount + 1), 5000)
      } else {
        if (titleEl) titleEl.textContent = 'Payment not yet confirmed'
        target.textContent = `Payment is still being confirmed (ref: ${ref}). Your cart and checkout details are saved. Please do not pay again while we check. Use the button below to check again, or contact us on ${contactVia} with your reference.`
        target.className = 'form-status form-status-persistent form-status-working'
        const retryButton = document.querySelector('[data-payment-retry]')
        if (retryButton) retryButton.hidden = false
      }
    } else {
      if (titleEl) titleEl.textContent = 'Payment status unclear'
      target.textContent = `We could not confirm your payment status (ref: ${ref}). Your cart and checkout details are saved. Please do not pay again yet. Check again below or contact us on ${contactVia} with your reference.`
      target.className = 'form-status form-status-persistent form-status-working'
      const retryButton = document.querySelector('[data-payment-retry]')
      if (retryButton) retryButton.hidden = false
    }
  } catch (error) {
    if (!target.isConnected) return
    if (titleEl) titleEl.textContent = 'Unable to verify payment'
    target.textContent = `Unable to verify payment status (ref: ${transactionRef}). Your cart and checkout details are saved. Please do not pay again yet. Check again below or contact us on ${contactVia} with your reference number.`
    target.className = 'form-status form-status-persistent form-status-error'
    const retryButton = document.querySelector('[data-payment-retry]')
    if (retryButton) retryButton.hidden = false
  }
}


async function handleContactSubmit(event) {
  event.preventDefault()
  const form = event.currentTarget
  const status = form.querySelector('[data-contact-status]')
  const submit = form.querySelector('[data-contact-submit]')
  const formType = form.dataset.formType || 'contact'
  const data = Object.fromEntries(new FormData(form).entries())
  data.formType = formType

  submit.disabled = true
  status.className = 'form-status form-status-working'
  status.textContent = 'Sending your message…'

  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    const result = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(result.error || 'Something went wrong.')

    const igUrl = `${instagramUrl}?hl=en`
    const msgText = data.message || ''
    status.className = 'form-status form-status-success contact-success-state'
    status.innerHTML = `
      <p><strong>Message received!</strong> We'll be in touch soon.</p>
      <p>You can also follow up with us directly on ${instagramActive ? 'Instagram' : 'WhatsApp'}. Copy your message below and paste it into ${instagramActive ? 'our DM' : 'the chat'}.</p>
      <textarea class="contact-copy-box" readonly rows="4" data-msg-display></textarea>
      <div class="contact-success-actions">
        <button class="btn btn-secondary" data-copy-msg>Copy message</button>
        <a class="btn btn-primary" href="${instagramActive ? igUrl : whatsappMessageUrl(msgText)}" target="_blank" rel="noreferrer">${instagramActive ? 'Open Instagram DM' : 'Open WhatsApp'}</a>
      </div>
    `
    const msgDisplay = status.querySelector('[data-msg-display]')
    if (msgDisplay) msgDisplay.value = msgText
    form.querySelectorAll('input, textarea, select, button[type=submit]').forEach((el) => { el.disabled = true })
    status.scrollIntoView({ behavior: 'smooth', block: 'nearest' })

    status.querySelector('[data-copy-msg]')?.addEventListener('click', () => {
      navigator.clipboard?.writeText(msgText).then(() => {
        const btn = status.querySelector('[data-copy-msg]')
        if (btn) { btn.textContent = 'Copied!'; setTimeout(() => { btn.textContent = 'Copy message' }, 2000) }
      })
    })
  } catch (err) {
    status.className = 'form-status form-status-error'
    status.textContent = err.message || `Unable to send. Please try again or reach out on ${instagramActive ? 'Instagram' : 'WhatsApp'}.`
    status.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    submit.disabled = false
  }
}

function initRevealObserver() {
  const others = document.querySelectorAll('[data-reveal]')
  if (others.length) {
    const io2 = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          io2.unobserve(entry.target)
        }
      })
    }, { threshold: 0.08 })
    others.forEach((el) => io2.observe(el))
  }
  const cards = document.querySelectorAll('.product-card')
  if (!cards.length) return
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible')
        io.unobserve(entry.target)
      }
    })
  }, { threshold: 0.06 })
  cards.forEach((card, i) => {
    card.style.setProperty('--reveal-delay', `${i * 55}ms`)
    io.observe(card)
  })
}

// Hero slideshow: cross-fade every 5.5s after the page has loaded; arrows and dots to move it yourself (which also
// restarts the timer); pauses while hovered/focused or the tab is hidden; no auto-advance with reduced motion.
let heroTimer = null
function bindHeroStage() {
  clearInterval(heroTimer)
  heroTimer = null
  const stage = document.querySelector('[data-stage]')
  if (!stage) return
  const slides = [...stage.querySelectorAll('[data-stage-slide]')]
  const captions = [...stage.querySelectorAll('[data-stage-caption]')]
  const dots = [...stage.querySelectorAll('[data-stage-dot]')]
  if (slides.length < 2) return
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  let current = 0
  let paused = false
  let loaded = false

  const loadRest = () => {
    if (loaded) return
    loaded = true
    slides.forEach((slide) => {
      const img = slide.querySelector('img[data-stage-src]')
      if (!img) return
      const holder = document.createElement('template')
      holder.innerHTML = `<img ${img.dataset.stageSrc}>`
      const source = holder.content.firstElementChild
      if (source.getAttribute('sizes')) img.sizes = source.getAttribute('sizes')
      if (source.getAttribute('srcset')) img.srcset = source.getAttribute('srcset')
      img.src = source.getAttribute('src')
      img.removeAttribute('data-stage-src')
    })
  }

  const show = (index) => {
    current = (index + slides.length) % slides.length
    slides.forEach((slide, i) => slide.classList.toggle('is-active', i === current))
    captions.forEach((caption, i) => {
      caption.classList.toggle('is-active', i === current)
      if (i === current) { caption.removeAttribute('tabindex'); caption.removeAttribute('aria-hidden') }
      else { caption.setAttribute('tabindex', '-1'); caption.setAttribute('aria-hidden', 'true') }
    })
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === current)
      if (i === current) dot.setAttribute('aria-current', 'true')
      else dot.removeAttribute('aria-current')
    })
    applyTheme(current)
  }

  // BLOOM: the whole hero takes on the bouquet's colours, and a soft burst of its petals marks the change
  const hero = document.querySelector('[data-hero-bloom]')
  const data = heroSlideData()
  const backdrops = hero ? [...hero.querySelectorAll('[data-stage-backdrop]')] : []
  const kicker = hero?.querySelector('[data-stage-kicker]')
  const mood = hero?.querySelector('[data-stage-mood]')
  const count = stage.querySelector('[data-stage-count]')
  const burst = stage.querySelector('[data-stage-burst]')
  let themed = 0
  function applyTheme(index) {
    if (!hero || !data[index] || index === themed) return
    themed = index
    hero.setAttribute('style', heroThemeStyle(data[index].theme))
    backdrops.forEach((layer, i) => layer.classList.toggle('is-active', i === index))
    if (kicker) kicker.textContent = `${String(index + 1).padStart(2, '0')} — ${data[index].product.name}`
    if (mood) mood.textContent = data[index].mood
    if (count) count.textContent = String(index + 1).padStart(2, '0')
    if (burst && !reduced) {
      burst.innerHTML = Array.from({ length: 10 }, (_, i) => {
        const angle = (i / 10) * Math.PI * 2 + Math.random() * 0.5
        const dist = 120 + Math.random() * 90
        return `<span style="--dx:${Math.round(Math.cos(angle) * dist)}px;--dy:${Math.round(Math.sin(angle) * dist)}px;--r:${Math.round(Math.random() * 300)}deg;animation-delay:${Math.round(Math.random() * 120)}ms"></span>`
      }).join('')
    }
  }

  const tick = () => {
    if (!document.body.contains(stage)) { clearInterval(heroTimer); heroTimer = null; return }
    if (!paused && !document.hidden) show(current + 1)
  }
  const restart = () => {
    clearInterval(heroTimer)
    heroTimer = reduced ? null : setInterval(tick, 5500)
  }

  stage.querySelectorAll('[data-stage-nav]').forEach((button) => button.addEventListener('click', () => {
    loadRest(); show(current + Number(button.dataset.stageNav)); restart()
  }))
  dots.forEach((dot) => dot.addEventListener('click', () => { loadRest(); show(Number(dot.dataset.stageDot)); restart() }))
  stage.addEventListener('mouseenter', () => { paused = true })
  stage.addEventListener('mouseleave', () => { paused = false })
  stage.addEventListener('focusin', () => { paused = true })
  stage.addEventListener('focusout', () => { paused = false })
  // swipe on phones
  let touchX = null
  stage.addEventListener('touchstart', (event) => { touchX = event.touches[0].clientX }, { passive: true })
  stage.addEventListener('touchend', (event) => {
    if (touchX === null) return
    const dx = event.changedTouches[0].clientX - touchX
    touchX = null
    if (Math.abs(dx) > 40) { loadRest(); show(current + (dx < 0 ? 1 : -1)); restart() }
  }, { passive: true })

  const start = () => { loadRest(); restart() }
  if (document.readyState === 'complete') setTimeout(start, 1200)
  else window.addEventListener('load', () => setTimeout(start, 1200), { once: true })
}

function bindProductGalleries(root = document) {
  root.querySelectorAll('.product-gallery').forEach((gallery) => {
    const track = gallery.querySelector('.product-gallery-track')
    const dots = [...gallery.querySelectorAll('.product-gallery-dot')]
    const navButtons = [...gallery.querySelectorAll('[data-gallery-nav]')]
    if (!track || dots.length < 2) return

    const updateDots = () => {
      const active = Math.round(track.scrollLeft / Math.max(track.clientWidth, 1))
      dots.forEach((dot, index) => dot.classList.toggle('is-active', index === active))
    }

    navButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const direction = button.dataset.galleryNav === 'next' ? 1 : -1
        track.scrollBy({ left: direction * track.clientWidth, behavior: 'smooth' })
      })
    })
    track.addEventListener('scroll', updateDots, { passive: true })
    updateDots()
  })
}

async function loadInstagramFeed() {
  if (!instagramActive) return
  const grid = document.getElementById('ig-feed-grid')
  if (!grid) return

  try {
    const res = await fetch('/api/instagram-feed')
    if (!res.ok) throw new Error('unavailable')
    const { posts = [] } = await res.json()

    const items = posts.slice(0, 6).filter((p) => p.media_type !== 'VIDEO' ? p.media_url : p.thumbnail_url)
    if (!items.length) throw new Error('no posts')

    grid.innerHTML = items.map((post) => {
      const img = post.media_type === 'VIDEO' ? post.thumbnail_url : post.media_url
      const caption = post.caption ? esc(post.caption.slice(0, 80)) : 'Bloomfield Flowers on Instagram'
      return `
        <a class="ig-post" href="${esc(post.permalink)}" target="_blank" rel="noreferrer" aria-label="${caption}">
          <img src="${esc(img)}" alt="${caption}" loading="lazy" decoding="async">
          <span class="ig-post-overlay" aria-hidden="true">${igIcon}</span>
        </a>
      `
    }).join('')
  } catch {
    document.getElementById('ig-feed-section')?.remove()
  }
}

function bindEvents() {
  document.querySelector('[data-payment-retry]')?.addEventListener('click', event => {
    event.currentTarget.hidden = true
    const target = document.querySelector('[data-payment-status]')
    if (target) target.className = 'form-status form-status-persistent form-status-working'
    verifyReturnedPayment()
  })
  loadInstagramFeed()
  initRevealObserver()
  bindHeroStage()
  bindProductGalleries()

  document.querySelectorAll('[data-product-link]').forEach((link) => {
    link.addEventListener('click', () => rememberShopReturn(link.dataset.productLink))
  })

  document.querySelectorAll('[data-shop-back]').forEach((link) => {
    link.addEventListener('click', () => rememberShopReturn(link.dataset.shopBack))
  })

  document.querySelectorAll('[data-copy-code]').forEach((button) => {
    button.addEventListener('click', async () => {
      const label = button.querySelector('[data-copy-label]')
      try {
        await navigator.clipboard.writeText(button.dataset.copyCode)
        if (label) label.textContent = 'Copied ✓'
      } catch {
        if (label) label.textContent = 'Add it at checkout'
      }
      setTimeout(() => { if (label) label.textContent = 'Tap to copy' }, 2200)
    })
  })

  bindProductOptions(document)
  document.querySelectorAll('[data-add]').forEach((button) => {
    button.addEventListener('click', () => handleAddToCart(button))
  })

  document.querySelectorAll('[data-quick-view]').forEach((button) => {
    button.addEventListener('click', () => showProductQuickView(button.dataset.quickView))
  })

  const shopPriceFilterSelect = document.querySelector('[data-shop-price-filter]')
  if (shopPriceFilterSelect) {
    shopPriceFilterSelect.addEventListener('change', () => {
      shopPriceFilter = shopPriceFilterSelect.value
      renderApp()
    })
  }

  const shopSortSelect = document.querySelector('[data-shop-sort]')
  if (shopSortSelect) {
    shopSortSelect.addEventListener('change', () => {
      shopSort = shopSortSelect.value
      renderApp()
    })
  }

  document.querySelectorAll('[data-shop-view]').forEach((button) => {
    button.addEventListener('click', () => {
      saveShopView(button.dataset.shopView)
      renderApp()
    })
  })

  document.querySelectorAll('[data-occasion-tab]').forEach((button) => {
    button.addEventListener('click', () => {
      shopOccasionFilter = button.dataset.occasionTab
      history.replaceState(null, '', shopOccasionFilter === 'all' ? '/shop' : `/shop?occasion=${shopOccasionFilter}`)
      renderApp()
    })
  })

  bindShopEndPrompt()

  document.querySelectorAll('[data-qty]').forEach((button) => {
    button.addEventListener('click', () => updateQty(button.dataset.id, button.dataset.qty === 'plus' ? 1 : -1))
  })

  document.querySelectorAll('[data-contact-form]').forEach((form) => {
    form.addEventListener('submit', handleContactSubmit)
  })

  const cartCitySelect = document.querySelector('[data-cart-city]')
  if (cartCitySelect) {
    cartCitySelect.addEventListener('change', () => {
      const newCity = cartCitySelect.value
      saveCartCity(newCity)
      renderApp()
    })
  }

  const applyCouponBtn = document.querySelector('[data-apply-coupon]')
  if (applyCouponBtn) {
    applyCouponBtn.addEventListener('click', async () => {
      const input = document.querySelector('[data-coupon-input]')
      const statusEl = document.querySelector('[data-coupon-status]')
      const code = (input?.value || '').trim().toUpperCase()
      if (!code) return

      applyCouponBtn.disabled = true
      applyCouponBtn.textContent = '...'
      if (statusEl) {
        statusEl.textContent = ''
        statusEl.className = 'coupon-status'
      }

      const draft = getCheckoutDraft()
      const city = draft.city || getCartCity() || 'Lagos'
      const subtotal = cartTotal(city)

      try {
        const res = await fetch('/api/checkout/apply-coupon', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, subtotal }),
        })
        const result = await res.json().catch(() => ({}))

        if (!res.ok || !result.valid) {
          appliedDiscount = null
          if (statusEl) {
            statusEl.textContent = result.error || 'Invalid code'
            statusEl.className = 'coupon-status coupon-status-error'
          }
        } else {
          appliedDiscount = {
            code: result.code,
            discountAmount: result.discountAmount,
            freeDelivery: result.freeDelivery,
            message: result.message,
          }
          if (statusEl) {
            statusEl.textContent = result.message
            statusEl.className = 'coupon-status coupon-status-success'
          }
        }

        updateCheckoutSummary(city, draft.area || '', (draft.deliveryMethod || 'delivery') === 'pickup')
      } catch {
        if (statusEl) {
          statusEl.textContent = 'Could not apply code. Please try again.'
          statusEl.className = 'coupon-status coupon-status-error'
        }
      } finally {
        applyCouponBtn.disabled = false
        applyCouponBtn.textContent = 'Apply'
      }
    })
  }

  const checkoutForm = document.querySelector('[data-checkout-form]')
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', handleCheckoutSubmit)

    checkoutForm.querySelectorAll('[name="deliveryMethod"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        const pickup = radio.value === 'pickup'
        const deliveryFields = checkoutForm.querySelector('[data-delivery-fields]')
        const pickupFields = checkoutForm.querySelector('[data-pickup-fields]')
        if (deliveryFields) {
          deliveryFields.classList.toggle('hidden', pickup)
          deliveryFields.querySelectorAll('input, select, textarea').forEach((el) => { el.disabled = pickup })
        }
        if (pickupFields) pickupFields.classList.toggle('hidden', !pickup)
        checkoutForm.querySelectorAll('.method-option').forEach((opt) => {
          opt.classList.toggle('is-selected', opt.querySelector('input')?.checked)
        })
        const currentCity = checkoutForm.querySelector('[name="city"]')?.value || getCartCity() || 'Lagos'
        const currentArea = checkoutForm.querySelector('[name="area"]')?.value || ''
        updateCheckoutSummary(currentCity, currentArea, pickup)
        syncPhSameDayNotice(checkoutForm)
      })
    })

    // Some mobile date pickers only fire "change", not "input".
    checkoutForm.querySelector('[name="deliveryDate"]')?.addEventListener('change', () => syncPhSameDayNotice(checkoutForm))

    let feeUpdateTimeout
    checkoutForm.querySelectorAll('input, select, textarea').forEach((field) => {
      field.addEventListener('input', () => {
        if (field.name === 'phone' || field.name === 'recipientPhone') {
          const rawCleaned = String(field.value).replace(/[^\d+]/g, '')
          field.value = sanitizePhoneInput(field.value)
          const warningEl = checkoutForm.querySelector(`[data-phone-warning="${field.name}"]`)
          if (warningEl) warningEl.hidden = rawCleaned.length <= NIGERIA_PHONE_MAX_LENGTH
        }

        const newDraft = {
          ...getCheckoutDraft(),
          [field.name]: field.value,
        }
        saveCheckoutDraft(newDraft)

        if (field.name === 'city' || field.name === 'deliveryDate') syncPhSameDayNotice(checkoutForm)

        if (field.name === 'city' || field.name === 'area') {
          clearTimeout(feeUpdateTimeout)
          feeUpdateTimeout = setTimeout(() => {
            const pickupActive = (newDraft.deliveryMethod || 'delivery') === 'pickup'
            if (!pickupActive) {
              const feeDisplay = document.querySelector('[data-delivery-fee-display]')
              if (feeDisplay) feeDisplay.innerHTML = renderDeliveryFeeContent(newDraft.city, newDraft.area)
            }
            if (field.name === 'city') {
              saveCartCity(newDraft.city)
              const suggestions = document.querySelector('[data-area-suggestions]')
              if (suggestions) suggestions.innerHTML = areaSuggestionOptions(newDraft.city)
            }
            cartDetailed(newDraft.city).forEach((item) => {
              const el = document.querySelector(`[data-checkout-item-total="${item.key}"]`)
              if (el) el.textContent = naira.format(item.subtotal)
            })
            updateCheckoutSummary(newDraft.city || getCartCity() || 'Lagos', newDraft.area || '', pickupActive)
          }, 350)
        }

        if (field.name === 'deliveryDate') {
          const timeSelect = checkoutForm.querySelector('[data-delivery-time-select]')
          if (timeSelect) {
            const currentTime = timeSelect.value
            timeSelect.innerHTML = `<option value="" disabled>Select a time</option>${deliveryTimeOptions(currentTime, field.value)}`
            if (currentTime && !timeSelect.querySelector(`option[value="${currentTime}"]`)) {
              timeSelect.value = ''
            } else if (currentTime) {
              timeSelect.value = currentTime
            }
          }
        }
      })
    })
  }

  const header = document.querySelector('.site-header')
  const navToggle = document.querySelector('[data-nav-toggle]')
  const navPanel = document.querySelector('[data-nav-panel]')

  if (header && navToggle && navPanel) {
    const closeNav = () => {
      header.classList.remove('is-open')
      navToggle.setAttribute('aria-expanded', 'false')
    }

    navToggle.addEventListener('click', () => {
      const isOpen = header.classList.toggle('is-open')
      navToggle.setAttribute('aria-expanded', String(isOpen))
    })

    navPanel.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeNav)
    })

    document.addEventListener('click', (event) => {
      if (!header.classList.contains('is-open')) return
      if (header.contains(event.target)) return
      closeNav()
    })

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeNav()
    })
  }
}

let lastRenderedRoute = ''

function scrollToHashTarget(behavior) {
  const id = location.hash.slice(1)
  if (!id || id.startsWith('/')) return false
  let decodedId
  try {
    decodedId = decodeURIComponent(id)
  } catch {
    return false
  }
  const target = document.getElementById(decodedId)
  if (!target) return false
  target.scrollIntoView({ block: 'start', behavior })
  return true
}

function renderApp() {
  try {
    const route = checkoutResultState()
    const shouldResetScroll = route !== lastRenderedRoute
    const currentScrollX = window.scrollX
    const currentScrollY = window.scrollY
    const shopReturn = getShopReturn()
    const shouldRestoreShopPosition = route === 'shop' && Boolean(shopReturn.productId || shopReturn.scrollY)

    app.innerHTML = router(route)
    injectFaqJsonLd(route === 'home')
    trackPageView(route)

    if (shouldRestoreShopPosition) {
      requestAnimationFrame(() => {
        const target = shopReturn.productId ? document.getElementById(`product-${shopReturn.productId}`) : null
        if (target) {
          target.scrollIntoView({ block: 'center', behavior: 'auto' })
          target.classList.add('is-return-target')
          setTimeout(() => target.classList.remove('is-return-target'), 1800)
        } else if (shopReturn.scrollY) {
          window.scrollTo({ top: shopReturn.scrollY, left: 0, behavior: 'auto' })
        }
        clearShopReturn()
      })
    } else if (shouldResetScroll) {
      if (!scrollToHashTarget('auto')) window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    } else {
      window.scrollTo({ top: currentScrollY, left: currentScrollX, behavior: 'auto' })
    }

    bindEvents()
    if (route === 'checkout-complete') verifyReturnedPayment()
    lastRenderedRoute = route
  } catch (err) {
    console.error('Render error:', err)
    if (app) app.innerHTML = '<div style="padding:3rem;text-align:center"><p>Something went wrong loading this page. <a href="/">Reload</a> or <a href="https://wa.me/2347011203325" target="_blank">contact us on WhatsApp</a>.</p></div>'
  }
}

// FAQPage structured data must match visible content, so it only exists while the homepage (with its FAQ) is shown.
function injectFaqJsonLd(show) {
  const existing = document.getElementById('faq-jsonld')
  if (!show) { existing?.remove(); return }
  if (existing) return
  const script = document.createElement('script')
  script.type = 'application/ld+json'
  script.id = 'faq-jsonld'
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: siteFaqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  })
  document.head.appendChild(script)
}

function injectProductJsonLd() {
  if (document.getElementById('product-catalog-jsonld')) return

  const merchantReturnPolicy = {
    '@type': 'MerchantReturnPolicy',
    returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
    applicableCountry: 'NG',
  }

  const shippingDeliveryTime = {
    '@type': 'ShippingDeliveryTime',
    handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 0, unitCode: 'DAY' },
    transitTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 1, unitCode: 'DAY' },
  }

  const shippingDetails = [
    {
      '@type': 'OfferShippingDetails',
      shippingRate: { '@type': 'MonetaryAmount', value: 4000, currency: 'NGN' },
      shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'NG', addressRegion: 'Lagos' },
      deliveryTime: shippingDeliveryTime,
    },
    {
      '@type': 'OfferShippingDetails',
      shippingRate: { '@type': 'MonetaryAmount', value: 3500, currency: 'NGN' },
      shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'NG', addressRegion: 'Abuja' },
      deliveryTime: shippingDeliveryTime,
    },
    {
      '@type': 'OfferShippingDetails',
      shippingRate: { '@type': 'MonetaryAmount', value: 5000, currency: 'NGN' },
      shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'NG', addressRegion: 'Port Harcourt' },
      deliveryTime: shippingDeliveryTime,
    },
  ]

  const aggregateRating = {
    '@type': 'AggregateRating',
    ratingValue: reviewAggregate.ratingValue,
    reviewCount: reviewAggregate.reviewCount,
    bestRating: reviewAggregate.bestRating,
  }

  const review = testimonials.map((t) => ({
    '@type': 'Review',
    reviewRating: { '@type': 'Rating', ratingValue: t.rating, bestRating: reviewAggregate.bestRating },
    author: { '@type': 'Person', name: t.name },
    reviewBody: t.text,
  }))

  const itemListElement = products
    .map((product, index) => {
      const { low, high } = priceBounds(product.price)
      const offers = low === high
        ? { '@type': 'Offer', priceCurrency: 'NGN', price: low, availability: 'https://schema.org/InStock', url: `${SITE_URL}/product/${product.id}`, hasMerchantReturnPolicy: merchantReturnPolicy, shippingDetails }
        : { '@type': 'AggregateOffer', priceCurrency: 'NGN', lowPrice: low, highPrice: high, offerCount: 3, availability: 'https://schema.org/InStock', url: `${SITE_URL}/product/${product.id}`, hasMerchantReturnPolicy: merchantReturnPolicy, shippingDetails }

      return {
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'Product',
          name: product.name,
          description: product.description,
          image: productGallery(product).map((image) => `${SITE_URL}${image}`),
          url: `${SITE_URL}/product/${product.id}`,
          brand: { '@type': 'Brand', name: 'Bloomfield Flowers' },
          aggregateRating,
          review,
          offers,
        },
      }
    })

  const script = document.createElement('script')
  script.type = 'application/ld+json'
  script.id = 'product-catalog-jsonld'
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Bloomfield Flowers Catalog',
    itemListElement,
  })
  document.head.appendChild(script)
}

injectProductJsonLd()
window.addEventListener('popstate', renderApp)
window.addEventListener('hashchange', () => { if (migrateLegacyHashRoute()) renderApp() })
document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const link = event.target.closest('a[href]')
  if (!link || link.target === '_blank' || link.hasAttribute('download')) return
  const url = new URL(link.getAttribute('href'), location.href)
  if (url.origin !== location.origin || !isAppPath(url.pathname)) return
  event.preventDefault()
  // In-page anchors such as #lily-care: scroll on the same page, or carry the hash to the next page.
  if (url.hash && !url.hash.startsWith('#/') && url.pathname === location.pathname && url.search === location.search) {
    history.replaceState(null, '', url.hash)
    scrollToHashTarget('smooth')
    return
  }
  navigateTo(url.pathname + url.search + (url.hash.startsWith('#/') ? '' : url.hash))
})
document.addEventListener('click', (event) => {
  if (event.target.closest('[data-cookie-settings]')) window.BloomfieldConsent?.openSettings()
})
// Google Ads contact conversions: WhatsApp and phone links (consent-gated inside adsConversion).
document.addEventListener('click', (event) => {
  const link = event.target.closest?.('a[href]')
  if (!link) return
  const href = link.getAttribute('href') || ''
  if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) window.BloomfieldConsent?.adsConversion('whatsapp')
  else if (href.startsWith('tel:')) window.BloomfieldConsent?.adsConversion('phone')
}, true)
migrateLegacyHashRoute()
renderApp()
