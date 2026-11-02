# Risk note: buying a resold Apple Developer account (SEC-19, FN #218)

Date: 2026-10-23
Audience: Project Manager, before any purchase

## Recommendation
Do not buy a resold Apple Developer account. Enroll directly with Apple instead.

## Why
Apple's Developer Program License Agreement does not allow selling, reselling, renting or lending a developer account, or handing over login details or distribution certificates to people outside the team. A resold account breaks these terms from day one.

## Risks
- Revocation: Apple can terminate the account. All apps under it can be removed from distribution.
- Signing keys: the seller may keep access to the account, certificates and keys, and can revoke or reuse them.
- App takedown: if the account is closed, our app disappears from the App Store and TestFlight.
- Loss of account: the legal holder is the seller. We have no rights to recover the account.
- Identity mismatch: an organisation account needs a legal entity, a D-U-N-S number and a person with authority to sign for it. A resold account is unlikely to match.

## Options
1. Individual account, bought directly from Apple. Needs an Apple Account with two-factor authentication.
2. Organisation account, if a legal entity exists. Needs a D-U-N-S number, a public website and an organisation email.
3. Documented fallback: delay App Store release, use internal testing only, and record the decision.

## Chosen route
TO FILL: PM decision and date.

## References
- Apple Developer Program License Agreement (developer.apple.com/support/terms)
- Apple Developer Program enrollment pages (developer.apple.com/programs/enroll)
