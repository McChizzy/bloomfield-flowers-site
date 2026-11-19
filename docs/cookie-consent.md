# Cookie consent and independent release

This feature is based on main `3b92728`, not the payment/security review branch. It does not change payment APIs, webhook logic, database schema, product prices, delivery fees, dependencies or Vercel deployment settings.

## Behaviour

- Essential basket/checkout storage continues to work regardless of the cookie choice.
- Before a valid explicit choice, no Google Analytics, Microsoft Clarity, Vercel Analytics or Meta Pixel scripts are requested and no optional tracking events are queued.
- Visitors can Accept all, Reject optional or choose categories separately. Analytics covers Google Analytics, Clarity and Vercel Analytics. Marketing covers Meta Pixel. Both choices start unchecked.
- Consent controls and the shared runtime cover the SPA and all 12 static SEO landing pages. The SEO generator preserves the consent hooks. The unconditional no-JavaScript Meta image has been removed.
- The choice is saved under `bloomfield-cookie-consent-v1` for up to 180 days. Invalid, future-dated, expired or unreadable records default to no optional tracking. Persisted grants are honoured only if a temporary storage write/remove check succeeds. This avoids reusing a stale grant when preference storage has become read-only.
- A failed preference save keeps optional tracking off, tries to remove the old choice and explains the problem in settings. It never clears all local storage.
- Cookie settings remains accessible after choosing. Withdrawing an active category refreshes the page to unload third-party scripts, removes accessible first-party cookies for the denied category and preserves basket/checkout storage. Cross-tab withdrawal does the same. Third-party cookies and already-sent requests cannot be recalled by this page.
- Optional events that happened before consent are not replayed after consent. After acceptance, the current route is reported once, with query strings excluded from our explicit page-view payloads.
- Privacy and terms wording now acknowledges optional analytics/advertising and distinguishes it from order fulfilment. Vercel Analytics is deliberately consent-gated even though it is positioned as cookieless.

Declining optional tracking will reduce recorded analytics visits and advertising attribution. This is expected, not a broken checkout.

## Tests

```sh
npm ci
node --test tests/consent.test.js
npm run build
```

Optional browser checks use Playwright Core and Chromium installed in the local environment, not additional production dependencies:

```sh
BLOOMFIELD_PLAYWRIGHT_MODULE=file:///path/to/playwright-core/index.mjs \
BLOOMFIELD_CHROMIUM_PATH=/path/to/chrome \
node scripts/smoke-consent.mjs
```

The runner serves only loopback, intercepts vendor scripts, and mocks public API responses. It checks first-visit denial on all 13 entry points, category separation, rejection persistence, withdrawal, browser storage failures, cross-tab changes, no-JavaScript behaviour and essential shopping on desktop, tablet and mobile. It does not certify actual vendor ingestion or live payment delivery.

## Release boundaries

This commit can be reviewed for release independently of payment changes. Do not merge the payment review branch wholesale to obtain it. Lily-care commits `356ddd4` then `c8d6f3a` are separate candidates, subject to combined testing and a malformed-fragment navigation fix.

Keep payment verification/webhooks, notification handling, checkout validation/recovery, dependency upgrades and draft-expiry changes in the separately tested payment/security release. November 28/29 is a possible review/deployment window after the sale, not an automatic deployment or proof those fixes are finished.

Before any deployment, refresh main/review refs, recheck the exact diff and get approval. Test the intended preview environment and have a rollback plan. If consent itself needs an emergency rollback, keep optional tracking disabled rather than silently restoring unconditional tracker loading. No live database or vendor setting is changed by this feature.
