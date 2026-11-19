# Separate pre-sale release candidate

This is an isolated local candidate, not a deployment. It starts from main `3b92728`, includes lily-care commits `356ddd4` and `c8d6f3a`, then the cookie feature (`015a2c0` on main, cherry-picked here as `9abfbbe`).

## Include now, subject to preview approval

- Lily-care guide and product links from the other agent's branch.
- Cookie controls across the SPA and 12 landing pages, with consent-gated analytics/advertising and updated policy wording.
- A narrow lily-navigation guard: malformed percent-encoded anchors must not throw during rendering or prevent later event binding.
- The owner-approved public health endpoint, separated from the payment bundle. GET returns only generic `ok` or `database unavailable` JSON with correct 200/503 and no-store; other methods return 405. The old payment-key suffix, URL password and environment-variable disclosure are removed. No health secret is needed.

The health route is the only server handler changed against main in this candidate. Checkout initiation/verification, payment webhooks, contact/Instagram handlers, keep-alive, shared server helpers, database schema, catalogue/prices, delivery logic, dependency/lockfiles and Vercel config remain identical to main.

The production keep-alive authentication change is still on the held review branch. A configured `CRON_SECRET` alone does not make the old main handler enforce it.

## Hold for the payment/security release

Do not merge the whole review branch to publish this candidate. Hold payment verification/signature changes, webhook notification handling, checkout validation and recovery, draft expiry, shared API hardening and dependency/mail-library upgrades for separate integration testing. This leaves some existing security gaps unresolved; it is not a claim the whole site passes the original safeguards checklist.

November 28 or 29 is a reasonable post-sale deployment window, not an automatic deployment. Before that release:

1. Verify live Supabase RLS/grants and `orders.notified_at`. The owner reports the column was added; this session's metadata query did not run because the Claude client hit its usage limit. Authentication itself is connected.
2. Fix/test amount and currency reconciliation, concurrent/replayed callbacks, verify-before-webhook order, mail failures, database failures and retry handling. `notified_at` by itself is not an atomic lock, and the current review code records it after catching mail errors. It does not prove reliable delivery or concurrency-safe deduplication.
3. Resolve the known future merge conflict in `src/main.js`: preserve `returnedPaymentState` from the payment branch, but do not restore unconditional Vercel injection or bypass consent.
4. Run the complete updated tests/build, isolated preview/sandbox checks and controlled end-to-end payment/contact email checks. A mock test is not evidence of real email delivery.
5. Obtain approval for the exact release, verify production settings, prepare rollback and reconcile in-flight payments. Do not remove the additive database column merely to roll back code.

## Local checks

```sh
node --experimental-test-module-mocks --test tests/*.test.js
npm run build
node scripts/smoke-consent.mjs
```

The browser scripts use locally installed Playwright Core/Chromium configured as documented in `docs/cookie-consent.md`. Start `npm run preview -- --host 127.0.0.1 --port 4207 --strictPort`, then run `node scripts/smoke-release.mjs` with those same Playwright environment variables. It checks lily links, bad/legacy fragments, Back navigation, cart/checkout rendering and Black Friday teaser/live/end boundaries in Nigeria time across desktop/tablet/mobile. All API/vendor requests are mocked or blocked.

Before publishing, refresh remote refs and recheck the exact candidate. If preview approval/testing cannot finish before November 20, hold rather than rush during the sale. A consent rollback must keep trackers fail-closed; reverting only the lily/navigation additions is separate from restoring old unconditional tracking.
