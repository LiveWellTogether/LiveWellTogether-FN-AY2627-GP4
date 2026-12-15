# DV-69 · Device and browser matrix

[FN #135](https://github.com/LiveWellTogether/LiveWellTogether-FN-AY2627-GP4/issues/135) · 16 December 2026 HKT · uat `dc15002` · **Partial, release sign-off pending**

Codex ran Playwright against installed Windows browsers in headless mode. The local build used `npx expo export -p web` and a loopback static server resolving clean paths to exported HTML. No accounts, real OTPs or password changes were used. A narrow viewport tests responsive web layout only.

| Target | Environment | Result | Remaining work |
| --- | --- | --- | --- |
| Chrome | 158.0.8127.109 · 360×800 and 1366×768 | Fail on direct loads | Retest [#290](https://github.com/LiveWellTogether/LiveWellTogether-FN-AY2627-GP4/issues/290) and run signed-in checks |
| Edge | 159.0.4402.55 · same sizes | Fail on direct loads | Same as Chrome |
| Safari | Version and OS pending | Not run | Full checklist |
| iPhone smaller | Model and iOS pending | Not run | Full checklist |
| iPhone larger | Model and iOS pending | Not run | Full checklist |
| Android 1 | Honor 600 | Not run on this build | Earlier intro/profile testing needs a fresh run |
| Android 2 | Model and OS pending | Not run | Full checklist |
| Android 3 | Model and OS pending | Not run | Full checklist |

## Browser results and evidence

Each Pass links to a screenshot at the end of the interaction. The arrows and validation messages were checked during the run. Screenshots alone cannot show console errors.

| Check | Chrome 360 | Chrome 1366 | Edge 360 | Edge 1366 |
| --- | --- | --- | --- | --- |
| Next, Back, all three slides, Get Started opens registration | [Pass](./chrome360-intro.png) | [Pass](./chrome1366-intro.png) | [Pass](./msedge360-intro.png) | [Pass](./msedge1366-intro.png) |
| Empty registration shows email and password errors | [Pass](./chrome360-signup.png) | [Pass](./chrome1366-signup.png) | [Pass](./msedge360-signup.png) | [Pass](./msedge1366-signup.png) |
| Open and close Privacy Policy, then open Terms of Use | [Pass](./chrome360-privacy.png) | [Pass](./chrome1366-privacy.png) | [Pass](./msedge360-privacy.png) | [Pass](./msedge1366-privacy.png) |
| Empty login shows email and password errors | [Pass](./chrome360-login.png) | [Pass](./chrome1366-login.png) | [Pass](./msedge360-login.png) | [Pass](./msedge1366-login.png) |
| Forgot password opens reset request and rejects empty email | [Pass](./chrome360-reset.png) | [Pass](./chrome1366-reset.png) | [Pass](./msedge360-reset.png) | [Pass](./msedge1366-reset.png) |
| Switch to Traditional Chinese and reload intro | [Pass](./chrome360-language.png) | [Pass](./chrome1366-language.png) | [Pass](./msedge360-language.png) | [Pass](./msedge1366-language.png) |
| Choose Dark and Larger text, reload and verify Larger text remains on | [Pass](./chrome360-access.png) | [Pass](./chrome1366-access.png) | [Pass](./msedge360-access.png) | [Pass](./msedge1366-access.png) |
| Direct /login load without page errors | Fail | Fail | Fail | Fail |
| Direct /register load without page errors | Fail | Fail | Fail | Fail |
| No page error on /, /forgot-password, /reset-password and /reset-password?oobCode=invalid | Pass | Pass | Pass | Pass |

For direct loads, a fresh context was opened per URL and page errors observed through 1.3 seconds after load. Both failing routes emitted `Minified React error #418`. The forms remained usable. See [#290](https://github.com/LiveWellTogether/LiveWellTogether-FN-AY2627-GP4/issues/290) for reproduction steps. Dummy reset URLs only check rendering.

## Completing the matrix

Use the [review checklist](../SETUP-AND-REVIEW-CHECKLIST.md) alongside [current appearance options](../appearance.md). The old white-only expectation and three-step profile are outdated. Check both themes and the current two-step profile.

1. Record build, device model, OS, browser version, language, text scale and date for each run. On phones check status bar, keyboard clearance, large text and touch targets.
2. Repeat the public checks above. Use a disposable account to complete registration, 2FA, profile, login, dashboard, daily check-in and offline replay.
3. Check Explore, recipes and meal logging, activity timer, AI consent and report, settings and logout. Use isolated test services and synthetic data.
4. Record each result with redacted evidence and an issue link for each failure. Keep unexecuted checks marked as such until verified.
