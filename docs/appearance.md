# Appearance

- Choose Light or Dark in Me → Appearance, or in the Aa accessibility panel before signing in.
- The choice is stored locally on this device. Existing installations default to Light.
- Both modes use the same screens, layout, content and actions. Dark uses charcoal surfaces, fluorescent lime primary actions, electric cyan highlights, vivid orange activity and purple distance accents.
- High contrast and colour-blind settings continue to apply to either mode.
- English and Traditional Chinese labels are included. Navigation, status bar and native app background follow the selected mode.

Validation: lint and TypeScript checks passed; web switching, persistence after reload and unchanged button dimensions were checked. Native device appearance still needs a development-build/device check. Native configuration changes require a new build.

Codex assisted with the implementation and checks.

## Home navigation and weekly records

Home shows the app name and local date at the top left, with Settings and Profile icons at the top right. Profile remains accessible there; its bottom tab is hidden on web and native.

Weekly Streak contains a horizontally scrollable Monday–Sunday date strip, with previous/next week controls. Future dates are disabled. A dot means that day's authenticated backend response (or today's local pending preview) contains at least one recorded metric; it does not imply a goal was reached. Failed requests show an unavailable message rather than a completed streak. Selecting a date opens a read-only daily summary; Today Progress continues to show today's data.

## Profile and Settings

The Home greeting appears below the app name. It uses the selected time zone: morning before 12:00, afternoon before 18:00, evening thereafter, and refreshes each minute. An optional display name is shown when set; no account email is used as a name.

Profile now contains personal information and a pencil button opening `/profile-edit`. The editable display name (maximum 60 characters) is saved locally and synced through `/me/profile`; it is restored from `/me` on sign-in. BN migration `20261016060000_profile_display_name` adds the nullable name field.

The Home gear opens `/settings`: accessibility, theme, language, legal documents, export, units, daily-entry shortcut, trusted devices, logout and account deletion. Delete still requires confirmation, and a failed deletion keeps local data and displays an error.

## AI analysis preview

Dashboard has an AI Health Analysis button. It opens a local preview sheet only; no AI request, analysis or quota use occurs. Under-18 birth dates or youth age groups show the app's 18+ restriction message; contradictory age fields resolve to the restriction. Invalid or unknown ages ask the user to edit their profile. Recognised adult groups can preview the coming-soon message. This UI gate is not verified age assurance: the future AI backend must independently enforce eligibility before processing data.
