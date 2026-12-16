# Mobile Responsive Layout Testing Report

[DV-69 · #135](https://github.com/LiveWellTogether/LiveWellTogether-FN-AY2627-GP4/issues/135) · 16 December 2026 HKT · [LiveWellTogether](https://livewelltogether.vercel.app/)

**35 of 35 scoped checks passed.** No uncaught page errors or document-level horizontal overflow were detected at the seven checkpoints per profile.

Responsive testing was conducted using five mobile device viewport profiles to evaluate layout consistency, readability, navigation and accessibility across different screen sizes.

Codex automated touch interactions in independent portrait sessions using Chromium. The five profiles cover four distinct CSS sizes. Galaxy and Pixel share a viewport and use different pixel ratios. Each link opens a viewport screenshot at CSS resolution. The result file records dimensions, touch support and errors.

## Results and screenshots

| Viewport profile | CSS px | Pixel ratio | Result | Intro | Sign-up | Validation | Login | Reset | Display | 繁中 |
|---|---|---|---|---|---|---|---|---|---|---|
| iPhone SE | 375 × 667 | 2 | [7/7](se/result.json) | [Pass](se/intro.png) | [Pass](se/register.png) | [Pass](se/validation.png) | [Pass](se/login.png) | [Pass](se/reset.png) | [Pass](se/display.png) | [Pass](se/chinese.png) |
| iPhone 14 Pro Max | 430 × 932 | 3 | [7/7](max/result.json) | [Pass](max/intro.png) | [Pass](max/register.png) | [Pass](max/validation.png) | [Pass](max/login.png) | [Pass](max/reset.png) | [Pass](max/display.png) | [Pass](max/chinese.png) |
| Samsung Galaxy S20 Ultra | 412 × 915 | 3.5 | [7/7](galaxy/result.json) | [Pass](galaxy/intro.png) | [Pass](galaxy/register.png) | [Pass](galaxy/validation.png) | [Pass](galaxy/login.png) | [Pass](galaxy/reset.png) | [Pass](galaxy/display.png) | [Pass](galaxy/chinese.png) |
| Pixel 7 | 412 × 915 | 2.625 | [7/7](pixel/result.json) | [Pass](pixel/intro.png) | [Pass](pixel/register.png) | [Pass](pixel/validation.png) | [Pass](pixel/login.png) | [Pass](pixel/reset.png) | [Pass](pixel/display.png) | [Pass](pixel/chinese.png) |
| Honor 600 (custom) | 360 × 800 | 3 | [7/7](honor/result.json) | [Pass](honor/intro.png) | [Pass](honor/register.png) | [Pass](honor/validation.png) | [Pass](honor/login.png) | [Pass](honor/reset.png) | [Pass](honor/display.png) | [Pass](honor/chinese.png) |

## What was verified

- **Intro** — Next opened the second slide. Back restored the first.
- **Sign-up** — Next twice and Get Started opened the form with Confirm password.
- **Validation** — Empty registration showed email and password rule errors.
- **Login** — Direct login load and empty submission displayed both required-field errors.
- **Reset** — Forgot password opened the reset form. An empty request triggered email validation.
- **Display** — Selected Dark and Larger text. Reopening the panel after reload showed both settings retained.
- **繁中** — Switched to Traditional Chinese. The first slide and Next label remained translated after reload.

## Small-screen follow-up

At 375 × 667 with larger text, the bottom of the display panel and the Traditional Chinese login link extended below the initial viewport. In a repeat run both controls could be scrolled into view and tapped. The panel closed and the link opened the translated login form. These extra images are outside the 35 checks.

[Close after scrolling](se/close.png) · [Translated login](se/scroll.png)

## Remaining coverage

All five sessions began signed out. No credentials were submitted. See [PR #296](https://github.com/LiveWellTogether/LiveWellTogether-FN-AY2627-GP4/pull/296) for separate signed-in observations. Physical iPhone and Android runs, Safari, native permissions and the remaining release checklist still need their own evidence.
