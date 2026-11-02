# Daily wellness: DV-22, DV-24, DV-26, DV-28

AI disclosure: Codex assisted with the local implementation and checks. GitHub status and comments are not changed by this implementation.

## Entry points

- `/health-entry`: manual steps, active minutes and sleep; device readings remain read-only unless explicitly overridden.
- Calendar → Check-in: records the selected date; water, meals, mood/energy, sleep and optional weight. Meals, mood/energy and sleep use dropdowns. Device-owned fields remain read-only. Clearing an existing manual weight removes it.
- Home → LiveWell score → Score breakdown: score, component weights/contributions, missing data and changes against yesterday.
- Settings → Units & time: kg/lb, cm/decimal ft, km/mi, 12/24-hour clock and IANA time zone. Conversion occurs at the UI boundary; BMI, calculations, profile API and daily metrics remain metric.

## Synchronisation

Signed-in accounts have separate local cache/queue keys. New check-ins and preferences persist locally before success is reported. The app retries at startup, after session changes, on returning to the foreground, every 15 seconds while foregrounded with pending changes (otherwise every minute), or through Retry sync/Refresh. Concurrent refresh triggers are coalesced. Absolute daily values make repeated uploads idempotent. Pending changes can be reviewed and discarded with confirmation. Disk failures are not reported as successful offline saves. Account-bound API requests prevent an old account's queue being sent under a newly signed-in account.

A 409 device-data conflict retains all pending changes for that date in order, while unrelated dates continue syncing. The user can confirm using server data for just that date, preserving other queued changes; discarding all pending changes is also available with confirmation. Both paths require successfully fetching authoritative data and saving the replacement before removing pending changes. Offline entry requires an existing locally stored sign-in. The cache stores health data on this device; deleting an account removes its wellness cache.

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

## DV-31: offline-first queue and conflict rules

- `lw.wellness.<accountId>` persists each draft before any upload. Server baselines are separate from the pending overlay; reopening forms cannot apply optimistic edits twice or resurrect a removed weight. Legacy queued drafts remain compatible.
- A successful upload is removed from the queue only after its returned day and the remaining queue reach disk together. Lost responses or disk failures retain the original write for replay. The existing server upserts absolute values under the unique account/date/metric key: retries replace a value rather than adding duplicate records or incrementing totals.
- Edits are FIFO for each date. For competing manual values, the last server-accepted write wins (the API does not support client timestamps or versions). Device-owned values require explicit override; sync never silently enables it. A conflicting date remains queued; unrelated dates can pass it. Its preview shows the server baseline rather than a partially applied local edit.
- Retry runs only while the app is active, with a 15-second pending-work interval and on foreground return. No new native dependency or background task is required. Closed/suspended apps wait until reopened. Health requests and refresh-token requests have a 15-second transport/body deadline, retaining queued changes on timeout.
- Account checks run before authenticated requests, including after token rotation. Changing sessions immediately hides old personal data. Queues stay on the original account, and the pending-review confirmation resets when the account changes.
- Pending review includes weight-removal operations. English and Traditional Chinese explain automatic retries and confirmed per-date server resolution.

Automated checks cover five offline drafts surviving persistence/restart and uploading without duplicate metrics, lost acknowledgements, disk failures before/after sending, same-date ordering, unrelated-date progress during conflict, device-owned previews, cleared weights, sign-out and account-bound request rejection, and request/body timeouts. These use an in-memory transport contract plus mocked fetch; they do not claim a physical airplane-mode test.

Native acceptance: sign in on iOS/Android, enable airplane mode, record five check-ins, close/reopen the app, verify pending previews, reconnect and wait up to 15 seconds while active. Compare server dates/metric counts, reopen, and verify no duplicate records. Repeat with device-data conflict, token expiry, account switching, and interruption during upload. DV-31 must remain open until native acceptance and team review are complete.
