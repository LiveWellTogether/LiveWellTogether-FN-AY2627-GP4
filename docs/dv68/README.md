## Supplemental browser checks on 16 December 2026

Maestro CLI 2.14.0 tested the public Vercel deployment. Its deployed revision was not independently identified. These checks use no account and submit no valid data.

| Target | Result | Evidence |
| --- | --- | --- |
| Android 16 emulator, medium_phone, Chrome 133.0.6943.137 | Passed in 33.7 s | [JUnit](mobile133.xml), [intro](intro.png), [registration](registration.png), [empty login](validation.png), [empty reset request](reset.png) |
| Headless desktop web | Passed in 13.9 s | [JUnit](web133.xml) |

Run from this directory with Chrome onboarding complete on a disposable emulator. Use its actual serial and a separate output directory for new evidence.

~~~sh
maestro --device emulator-5562 test --format JUNIT --output android-rerun.xml mobile133.yaml
maestro --platform web test --headless --format JUNIT --output web-rerun.xml web133.yaml
~~~

The desktop flow ends at the registration form. The Android browser flow also checks login and reset validation. Neither installs or tests the native application. [The native run](../../.maestro/README.md) is pending a sandbox APK and test services. Keep #133 open for completed signup, 2FA, profile setup, dashboard, synced check-in, AI report and logout.
