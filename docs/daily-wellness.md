# Daily wellness: DV-22, DV-24, DV-26, DV-28

AI disclosure: Codex assisted with the local implementation and checks. GitHub status and comments are not changed by this implementation.

## Entry points

- `/health-entry`: manual steps, active minutes and sleep; device readings remain read-only unless explicitly overridden.
- Calendar → Check-in: records the selected date; water, meals, mood/energy, sleep and optional weight. Meals, mood/energy and sleep use dropdowns. Device-owned fields remain read-only. Clearing an existing manual weight removes it.
- Home → LiveWell score → Score breakdown: score, component weights/contributions, missing data and changes against yesterday.
- Settings → Units & time: kg/lb, cm/decimal ft, km/mi, 12/24-hour clock and IANA time zone. Conversion occurs at the UI boundary; BMI, calculations, profile API and daily metrics remain metric.

## Synchronisation

Signed-in accounts have separate local cache/queue keys. New check-ins and preferences persist locally before success is reported. The app retries at startup, after session changes, every minute, or through Retry sync/Refresh. Absolute daily values make repeated uploads idempotent. Pending changes can be reviewed and discarded with confirmation. Disk failures are not reported as successful offline saves. Account-bound API requests prevent an old account's queue being sent under a newly signed-in account.

A 409 device-data conflict retains the pending entry for review; the user can discard pending changes, reload and explicitly override in Daily activity. This is basic check-in retry support, not completion of the separate DV-31 offline/conflict task. Offline entry requires an existing locally stored sign-in. The cache stores health data on this device; deleting an account removes its wellness cache.

The dashboard now uses recorded daily values, not the sample source. Day view shows a daily total because the API does not provide hourly data. Missing activity is labelled; it is not converted into synthetic hourly steps. Native health reading is still a separate task.

## Score contract: prototype-v1

The task specifies base weights: activity 40, hydration 20, nutrition 20, sleep/mood 20. Missing components are excluded and remaining weights normalised to 100. An empty day has no score. Recorded zero is not missing.

Provisional product constants, pending team confirmation:

- Activity: steps / profile step goal; use active minutes / 30 only when steps are missing.
- Hydration: water ml / 2,000.
- Nutrition: mean of recorded meals (skipped 0, light .75, normal 1, heavy .5).
- Sleep/mood: mean of available sleep hours / 8 and (mood − 1) / 4.
- Ratios clamp to 0–1. Weight and energy do not affect the score.

These are transparent prototype rules, not medical targets. The UI and BN share tested examples and version labels. Offline scores are labelled local previews; the server returns the authoritative score after sync.

## Validation and remaining acceptance

FN: lint, TypeScript, unit tests and web export. BN: lint, build, pure score tests and PostgreSQL/HTTP tests for ownership, value/date validation, idempotency, source precedence, explicit override, preferences and score changes.

Real phone gestures, 8-of-10 users completing within 60 seconds, actual phone health uploads and Designer/Figma acceptance remain to be checked. There is no AI Insights implementation yet; the stored unit preferences are available for its future summary integration. Existing reminder editing still uses HH:mm and local device notification time; notification scheduling changes belong to DV-32. Legacy recipe/meal-log integration belongs to DV-51.

Run the BN additive Prisma migration before using the new endpoints. Restart BN after regenerating its Prisma client if Windows has locked the engine DLL.

### Clearing daily weight

Clearing an existing manual weight in Check-in and saving sends `clearWeight: true` with the selected date. The API removes only that account/date manual weight, and offline previews apply the same removal. Repeating the request is safe. Device weight remains read-only. The profile weight is unchanged; Home BMI falls back to it when no daily weight exists.

### Account isolation, historical offline entry and export

UI profile/history are stored under `lw.appState.<accountId>`, separate from each account's wellness cache. Logging out clears the in-memory personal view; signing into another account loads its own records. The legacy unowned `lw.appState` is retained untouched and is not automatically imported into any account; only appearance preferences may be reused. Existing server profiles are recovered from `/me`. Legacy local-only records require an explicit owner-confirmed migration before reuse.

Calendar caches dates successfully loaded online. Cached dates remain editable when offline; pending writes overlay their server baseline, including after reopening the form. An unvisited historical date needs an initial online load. Synced or queued changes retain the selected date and account binding.

Settings export requires a successful authenticated `/me/export` response and includes canonical daily metrics, server profile/preferences, account-local meal/activity history, cached dates and pending offline changes. A failed server request shows an error rather than presenting an incomplete export. Account changes clear the export panel and reject in-flight exports for the previous account.
