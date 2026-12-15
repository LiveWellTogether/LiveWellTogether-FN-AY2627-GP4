# DV-68 Android E2E test

Use a disposable Android emulator only. Registration clears the installed app's data,
creates an account and accepts the app's terms. The second flow consents to AI
processing and requests one report. Use synthetic data, an isolated test Firebase
project and backend, and a test AI provider or stub. Never target production.

## Prerequisites

- Node 24, Java 21, Maestro CLI 2.14.0 and Android platform tools on PATH.
- Install a standalone Android test APK for this revision (com.livewelltogether.app)
  built via EAS, with the sandbox API reachable from the emulator. Expo Go and
  a dev launcher are not supported. Use English, metric units, Hong Kong time,
  a fresh profile, and disable password manager prompts.
- Enable email sign-up, new-device 2FA and AI reports. The account must be new.
  For automated runs configure the test backend to send OTP mail via SMTP to
  a dedicated Mailpit instance (allow test SMTP authentication, disable mail dry
  run and forwarding). Bind the Mailpit HTTP API to 127.0.0.1:8025 on the runner.
  The script looks up only the generated recipient and expected verification subject.
- For supervised runs omit E2E_MAILPIT, set E2E_EMAIL to a fresh controlled
  test address, and enter the six digits in the terminal when prompted.
  Use a private terminal. Do not record or share the prompt.

## Run from the repository root in PowerShell

```powershell
node .maestro/run.mjs --check
adb devices
$env:E2E_DEVICE = "emulator-5554" # replace with the disposable emulator serial
$env:E2E_SANDBOX = "1" # confirm the isolated setup above
$env:E2E_MAILPIT = "1"
node .maestro/run.mjs
```

The first command checks syntax only. Use the runner for a full test because
the second flow resumes the same email challenge. Yesterday is selected because
AI excludes today. Avoid crossing Hong Kong midnight during a run.

| Stage | Required observation |
| --- | --- |
| Sign-up and 2FA | New challenge, then profile setup after verification |
| Profile and dashboard | Both steps accepted and today's progress visible |
| Daily log | Yesterday selected, 250 ml saved and synced |
| AI | One-day warning, confirmation and generated insights and actions |
| Logout | Login screen visible |

## Evidence

The runner prints a unique temporary directory. Keep both JUnit XML files
(register.xml and complete.xml) and review the dashboard, synced, report and
logged-out screenshots. Record the build SHA, Android version, emulator model
and run time. A missing stage or nonzero exit is not a pass. Debug files, XML
and screenshots may contain credentials or personal data. Keep raw output private,
redact before sharing and remove disposable test accounts using the test service's
normal cleanup process. Use a new address for retries.
