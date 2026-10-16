# Device management and password reset

Local implementation for DV-16 and DV-17. AI disclosure: Codex assisted with implementation and checks.

## Trusted devices

Open Me → Trusted devices. The page lists devices that passed email 2FA, trust dates, trust expiry and the current device. Web labels show the recognised browser/major version and operating system. Native apps send iOS/Android and the model name (not the owner's personal device name). Only compact labels are stored; raw user-agent strings and location are not stored. Labels are best-effort display information, never authentication identifiers. Unknown clients retain the generic fallback.

Existing current browser records are enriched when listing devices; other old records are updated at the next sign-in. New devices carry the metadata through their email verification challenge before becoming trusted. Apply the additive trusted-device-label migration when setting up BN.

Remove requires confirmation. Removing another device ends its sessions; removing the current device returns to login. Log out of all devices requires confirmation, revokes every API session, removes trust and returns to login. Failed server requests display an error rather than claiming success. A revoked device needs email 2FA at its next sign-in. Ordinary Log out remains a current-session operation.

The API requires the corresponding BN changes. No database migration or new dependency is needed. Access tokens issued before this change are refreshed to obtain a session ID.

## Password reset hydration

Static rendering and the first hydration render both show a loading state. Only after hydration does the page use `oobCode` to select the reset form or missing-link message. Password validation and Firebase reset submission are retained.

Manual checks: directly open and reload `/reset-password?oobCode=...` and `/reset-password`; inspect the console for hydration errors. A real valid/expired Firebase code and actual password change need an account-owner test; arbitrary test strings do not prove a valid reset flow.

## Verification

Run `npm run lint`, `npx tsc --noEmit`, `npm test` and `npx expo export --platform web`. Backend unit tests cover account ownership and revoked/expired sessions. Opt-in PostgreSQL/HTTP tests cover device removal, immediate access/refresh rejection, logout-all and requiring 2FA again.

Real iOS/Android interaction and account-owner password-reset acceptance remain to be checked. Local implementation does not meet the team's review/merge requirement for Done.
