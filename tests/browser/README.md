# Browser release gates

Install the test browser once with `npx playwright install chromium`.

`npm run check:release` runs lint, TypeScript, one production build, unit/integration tests, functional/accessibility browser tests, isolated throttled performance tests, and the full npm audit. It never deploys.

The browser server is the compiled Cloudflare Worker in local Workerd, with `SECURITY_CSP_PREVIEW=1` so the nonce-based script policy is actually enforced. No production credentials are copied into fixtures. A missing local Calendly token may log an expected availability 503; the calendar iframe and the rest of the site remain usable.

The matrix covers 390/430px phones, a 690px unfolded viewport, 820/1024px tablets and 1440px desktop, in light/dark themes. Phone projects emulate mobile/touch input. These are Chromium emulations, not physical iPhone/Android measurements.

Tests cover repeated menu/modal lifecycles, keyboard focus/escape, serious/critical axe findings, overflow, the five-project loop, browser Back/Forward, back-to-top history, provider failures, date/time/details/Back geometry, video pause/resume and a CDP-dispatched touch swipe on phone layouts.

Booking and media contract tests use explicitly marked provider fixtures. They verify integration behavior without sending real booking/contact forms. The live provider test is separate: set `RUN_LIVE_PROVIDERS=1`, then run `npm run test:providers`. It navigates the real Calendly date/time/details/Back flow on phone/desktop without submitting the booking. It may fail if the provider has no available dates, is blocked, or changes its own UI; inspect before changing application code. Do not supply real personal information.

Performance tests run with one worker to avoid concurrent test processes distorting CPU-throttle measurements. The lab profile uses 4x CPU slowdown, 1.6 Mbps download and 150ms latency, with deterministic third-party fixtures. It records LCP/CLS/TTFB and gates LCP <=2500ms and CLS <=0.1. These are local lab values, not field Core Web Vitals or live Calendly response times. The Node build test also caps total shipped client JavaScript at 200 KiB gzip and any chunk at 80 KiB gzip.

Retain failure traces/screenshots. Screenshot changes need human review; the tests do not automatically approve a new visual baseline. Real device touch/smoothness, WebKit/Firefox behavior, provider account security and production monitoring remain separate checks.
