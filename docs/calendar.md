# Calendar logs

Calendar is a bottom-navigation tab on web and native. Month/Week views start Monday, with previous/next period controls, a selected date, today's outline, recorded-date dots, and Jump to today. Future dates cannot be selected. Light/dark, language, larger text, units and clock preferences apply.

Selecting a date lists all currently available records for that date:

- BN daily health metrics: steps, active minutes, sleep, water, breakfast/lunch/dinner, mood, energy and weight. Current-day pending previews come from Wellness state. Historical dates load authenticated `/health/day`.
- Existing local meal, activity and completed-goal entries from AppState history, identified as on-device/date-only records. They are separate from daily metric totals, not added together or presented as server-synced events.

Daily metrics retain the latest value per metric/date, not every edit or water increment. Displayed times are the last update time in the selected time zone; date-only legacy entries have no fabricated time. Historical local log date keys remain as originally recorded. Calendar is read-only and has retry/empty states.

BN `GET /health/calendar?from=YYYY-MM-DD&to=YYYY-MM-DD` returns unique recorded dates for the signed-in user from canonical metrics and legacy device summaries. A real date range of 1–62 days is required. This supports non-step entries and recorded zeros without fetching each day's full metrics. No schema migration is needed.

Validation: FN calendar leap-year/year-boundary tests, lint/typecheck, BN lint/build and DB integration tests for date validation, deduplication and ownership. Browser checked Month/Week, day selection, empty day, previous period and Jump to today. Native tab appearance remains a physical-device check.

Codex assisted with the implementation and checks. No GitHub status/comments or Git operations were performed.
