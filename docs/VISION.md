# LiveWellTogether: Vision, Scope and Success Measures

Version 1.1, 16 October 2026 (adds the 15 and 16 October decisions: UAT environment, release flow, AI for 18 and over). Owner: Li Tsung Pak (Project Manager). Task: PM-01.

Changes to this page go through a pull request with one review and an entry in the decision log.

## 1. Vision

LiveWellTogether is a free daily health companion for mobile and web. It collects steps and activity automatically from the phone, asks only for water, meals and mood in under a minute, and shows one daily LiveWell Score with optional AI advice. It answers Challenge 8 (Global Health): healthy habits should be easy, affordable and open to all ages and abilities, and health data stays private.

## 2. Who it is for

| Group | What they need |
|---|---|
| Busy students and working adults | No long typing. Steps and activity come from the phone. |
| People on a budget (for example parents) | Recipes with a cost per portion and a low-carbon label. Nothing important is locked behind payment. |
| Older adults and people with limited mobility | Gentle or chair-based activities, large text and a simple mode. |
| Privacy-conscious users | Export or delete all data, and switch AI on or off. |
| Family and friends | Streaks, awards and preset encouragement messages. |

## 3. What is in the first release (P1)

1. Sign up and sign in (email and password, Google, Sign in with Apple on iPhone), email 2FA on a new device, password reset by email.
2. Two-step profile: date of birth, sex, height, weight (BMI shown at once) and a few preferences.
3. Today dashboard: activity rings, LiveWell Score with an explanation, trends for day, week and month.
4. Automatic data: HealthKit on iPhone first, Health Connect on Android second. On the web, data synced from the phone is shown read-only; if there is none, the user types steps and sleep in a short form.
5. Quick check-in in under 60 seconds: water, three meals, mood, sleep, weight.
6. AI insights with DeepSeek, for users aged 18 and over only: separate consent, a limit of 5 analyses per user per month, a short result card (summary, three insights, three actions for tomorrow), safety wording, and an off switch.
7. Privacy: export and delete my data, privacy centre, English and Traditional Chinese, accessibility settings.
8. Running service: production back end and database on our private server in Hong Kong with HTTPS, web on Vercel, a UAT environment on Azure with synthetic data only, iOS build on TestFlight, Android APK.

## 4. Planned next (P2 and P3)

Recipes with cost and low-carbon label, daily three small goals, streaks and awards, weekly report, movement library, family and friends challenge, notifications, widgets, food photo logging, barcode scan. These stay in the plan and move forward as time allows; the Capacity sheet in the task backlog is used to decide.

## 5. Out of scope

- Medical diagnosis or treatment advice. AI output is general information and always says so.
- Selling or sharing user data.
- Using another company's logos, icons or layouts. Rings, colours and screens are our own design.

## 6. Success measures

| Measure | Target | Who checks |
|---|---|---|
| Daily check-in time | 80% of test users finish it within 60 seconds | Designer (usability test) |
| Usability | System Usability Scale 80 or more | Designer |
| AI limit | 5 analyses per user per month, no bypass in testing | Cyber, Developer |
| AI cost | About US$0.001 per analysis; stays under the monthly budget | Project Manager |
| Accessibility | Web Lighthouse Accessibility 90 or more; app works with large text and screen reader | Designer, Developer |
| Quality | Back-end test coverage 70% or more; no open serious defects at release | Developers, Project Manager |
| Security | No critical findings left open after the penetration test | Cyber |
| Deadlines | Log Task 3 on 27 Oct 2026; Log Task 4 on 10 Nov 2026 | Project Manager |

## 7. Main risks and gates

- Sending health summaries to DeepSeek (processed in China): AI does not go live until the privacy assessment (SEC-02) is passed. Users under 18 cannot use AI.
- The production server is in Hong Kong, outside the UK: the privacy policy says so and the transfer is assessed (SEC-03).
- Apple Developer account bought through a reseller can be withdrawn: a backup plan is in SEC-19.
- The plan is larger than the available time: tasks are listed in full and moved to Phase 2 by agreement, not removed.
- HealthKit and Health Connect need a development build and a real phone to test.

## 8. How we work

Plan and tasks: GitHub Project "LiveWellTogether Group 4" (Task IDs PM, DV, DS, SEC). Weekly rhythm: Monday plan, Wednesday check, Friday demo and review. No direct push to `uat` or `main`; every change is a pull request with one review, first into `uat`, then from `uat` into `main` after UAT testing.
