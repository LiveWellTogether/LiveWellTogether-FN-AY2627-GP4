# Activity Progress

Open Progress in the bottom navigation. The previous goals/badges screen is preserved at `/goals-progress`.

- All Time includes all available step/active-minute history, with monthly chart totals.
- Day uses the selected time zone's current date. Weekly starts Monday; Monthly starts on the first day. Current periods end today. The period button switches to the previous complete day/week/month.
- Active Days counts dates with steps > 0 or active minutes > 0. Time Spent totals recorded active minutes. Workout sessions are not available yet and display —.
- Steps use canonical daily metrics, overriding legacy device summaries without counting both. Today's local preview takes precedence when available.
- Calories are estimates using steps and the current height/weight/sex, matching Home; they are not measured historical energy expenditure. Rings use daily goal × elapsed calendar dates; All Time uses recorded dates. Missing totals display —; recorded zero stays 0.
- Charts show daily step totals (month/all-time charts scroll). Weekly Streak uses the same read-only date summary as Home.
- English/Traditional Chinese, light/dark and accessibility preferences apply. Failed history requests offer Retry.

BN adds authenticated `GET /health/progress?from=YYYY-MM-DD&to=YYYY-MM-DD`. It reads only the signed-in user's legacy steps and canonical steps/active minutes. No database migration is required.

Checks: FN lint/typecheck, period/aggregation tests, BN lint/build and PostgreSQL integration tests for historical merge, date filtering, authentication and ownership. Browser checks cover range switching and mobile layout; native tabs still require device verification.

Codex assisted with the implementation and checks.

## Chart motion

Shared progress rings sweep into their value over 800 ms; activity bars rise with a capped 25 ms stagger and a 700 ms transition. Updates interpolate from the current position. LiveWell score uses the same ring animation rather than a second JS animation loop. Numerical values and accessibility labels always report the actual data, not intermediate animation values.

The system Reduce Motion setting is checked before starting and observed while the app is open; reduced motion applies values immediately. Animations cancel on unmount, do not loop, and use the existing Reanimated dependency. Verified web rendering and time-range switching; native smoothness and OS accessibility changes still need physical-device verification.

On web, first playback waits until at least half the chart is visible. Replay controls were removed after verification; reduced motion remains respected.
