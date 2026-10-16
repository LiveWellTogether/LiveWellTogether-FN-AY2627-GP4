# LiveWellTogether – Front end (FN)

Expo (React Native) app for LiveWellTogether, Group 4, KV6014. It runs on iPhone, Android and the web.
The API and the database are in the back-end repository: `LiveWellTogether-BN-AY2627-GP4`. **Set that up first**, because the app needs it to sign in.

What the first build contains:

- Sign up and log in with Firebase (email and password, Google on the web), email code (2FA) on a new device
- Forgot password and change password pages
- Two-step profile: date of birth, sex, height, weight (BMI), four preferences
- Dashboard: steps and kcal rings, Day / Week / Month, editable body profile
- Settings: accessibility and language (English, Traditional Chinese)

The web version shows sample step data. Real phone steps need a development build (not Expo Go) and are planned.

---

## 1. Install these first (once)

| Tool | Why | Check |
|---|---|---|
| [Git](https://git-scm.com/downloads) | get and share code | `git --version` |
| [Node.js 24](https://nodejs.org) (or nvm-windows, then `nvm install 24` and `nvm use 24`) | run the app tools | `node -v` shows v24 |
| [Expo Go](https://expo.dev/go) on your phone (optional) | try the app on a phone | install from the App Store or Google Play |
| [GitHub CLI](https://cli.github.com) (optional) | open pull requests | `gh --version` |

## 2. Start the back end and the database first

Follow the README of `LiveWellTogether-BN-AY2627-GP4`: Docker database, `.env`, tables, then `node dist/main.js`. Check that <http://localhost:3000> shows `Hello World!`. Keep that terminal open.

## 3. Get the app code

```bash
git clone https://github.com/LiveWellTogether/LiveWellTogether-FN-AY2627-GP4.git
cd LiveWellTogether-FN-AY2627-GP4
npm install
```

(With GitHub CLI: `gh repo clone LiveWellTogether/LiveWellTogether-FN-AY2627-GP4`.)

## 4. Settings file (`.env.local`)

Copy the example and fill in the values:

```bash
cp .env.example .env.local        # PowerShell: Copy-Item .env.example .env.local
```

| Variable | Value |
|---|---|
| `EXPO_PUBLIC_FIREBASE_API_KEY`, `..._AUTH_DOMAIN`, `..._PROJECT_ID`, `..._STORAGE_BUCKET`, `..._MESSAGING_SENDER_ID`, `..._APP_ID` | Firebase console > Project settings > General > Your apps > Web app. Or ask the Project Manager. These identify the project and are not secret, but keep the file out of Git |
| `EXPO_PUBLIC_API_URL` | `http://localhost:3000` on a computer. On a phone use the IP address of your PC, for example `http://192.168.50.99:3000` |

`.env.local` is ignored by Git. If you change it, stop the app and start it again with `npx expo start --clear`.

## 5. Run the app

### On the web (easiest)

```bash
npx expo start --web
```

Open **<http://localhost:8081>**. Use `localhost`, not an IP address: Google sign-in only works on `localhost`.

Try it: **Create account** > tick both consents > enter the code from the email > profile steps > Dashboard. Use a real email address you can open. If the back end runs with `MAIL_DRY_RUN=true`, the code is in the back-end terminal instead.

### On your phone (Expo Go)

1. Phone and PC on the same Wi-Fi. Turn off VPN apps. Allow ports 3000 and 8081 in the Windows firewall
2. Set `EXPO_PUBLIC_API_URL` to your PC address (step 4)
3. Start Expo with your PC address and scan the QR code with Expo Go:

```powershell
$env:REACT_NATIVE_PACKAGER_HOSTNAME='192.168.50.99'; npx expo start
```

Expo Go can do email sign-in, 2FA, profile and Dashboard. It **cannot** do Google sign-in on the phone or real step data. Those need a development build.

## 6. Check your work

Daily activity, unit/time settings, quick check-in and the LiveWell score are documented in [Daily wellness](docs/daily-wellness.md), including offline retry, provisional score rules and remaining real-device acceptance.

```bash
npx tsc --noEmit    # type check
npx expo lint       # lint
npm test            # unit tests
```

All three must pass before you open a pull request.

## 7. Where things are

| Folder | What |
|---|---|
| `src/app` | screens (file name = address). `(tabs)/home.tsx` is the Dashboard |
| `src/components` | shared parts: buttons, rings, charts, profile block |
| `src/lib` | logic: `body.ts` (BMI, kcal), `auth.ts`, `api.ts`, `health/` (step sources) |
| `src/i18n/locales` | all text, in `en.ts` and `zh-Hant.ts`. Add every new text to **both** files |
| `src/state` | saved app data |

Screens for later releases (Meals, Move, Family, Progress, Reminders) are still in `src/app` but hidden from the tabs.

## 8. How we work with Git

We have two long-lived branches: `uat` (testing) and `main` (production). Both always work. **Nobody commits directly to `uat` or `main`.** Every change goes through a feature branch and a pull request. (GitHub does not enforce this on our free plan yet, so we keep to it by agreement. Emergency exceptions need a reason written in the pull request.)

### Release flow and environments

```
feature branch  ->  pull request  ->  CI  ->  merge to uat  ->  UAT testing  ->  pull request  ->  merge to main
                    (1 review)      (lint, type check, tests)   (deploys to UAT)   (UAT sign-off)   (deploys to production)
```

| Environment | Branch | Where it runs | Data |
|---|---|---|---|
| Local | your feature branch | your computer | test data |
| UAT (staging) | `uat` | Azure (student account): back-end server and database. Address to be added | synthetic test data only, its own secrets and its own Firebase project |
| Production | `main` | private server (Docker, HTTPS). Web on Vercel | real user data |

Backups go to Azure Storage, in two separate places for `uat` and `prod`. Details are in the back-end README and in tasks DV-03, DV-04 and DV-05. Automatic deployment is planned (DV-04); until it exists, the Developers deploy by hand after each merge.

Rules:

- Merging into `uat` needs: CI passes and 1 review. Merging `uat` into `main` needs: the UAT checks done, the approver named in the pull request, CI passes and 1 review
- Never copy real user data into UAT. Never use production secrets in UAT
- Urgent bug in production: branch from `main`, pull request into `main`, then merge `main` back into `uat` so they do not drift apart

### Start a task

1. Pick an issue from the GitHub Project board and assign it to yourself
2. Update `uat` and make a new branch from it:

```bash
git switch uat
git pull
git switch -c feat/7-dashboard-contrast-fix
```

### Branch names

Format: `type/issue-number-short-description`

- `type` is one of: `feat` (new feature), `fix` (bug fix), `docs` (documentation), `test` (tests), `refactor` (cleaner code, same behaviour), `chore` (tools, setup, CI)
- Lowercase letters, numbers and hyphens only. No spaces, capitals or underscores
- Short: 3 to 5 words after the number

Good: `feat/4-healthkit-steps`, `fix/6-reset-password-warning`, `docs/9-update-reports`
Bad: `Pui Man new stuff`, `feature_branch`, `fix`, `test123`

Wrong name? Rename it before you push:

```bash
git branch -m old-name feat/4-healthkit-steps
```

If it is already pushed: `git push origin feat/new-name`, then `git push origin --delete old-name`.

### Commit

Small commits with a message in the form `type: what changed` (present tense):

```bash
git add src/app/login.tsx
git commit -m "fix: show an error when the server cannot be reached"
```

Check `git status` before committing. Never add `.env.local`, `GoogleService-Info.plist` or any password (they are ignored; if one shows up, stop and ask).

### Push and pull request

```bash
git push -u origin feat/4-healthkit-steps
gh pr create --base uat --title "feat: read steps from HealthKit" --body "Closes #4"
```

(Or use the green **Compare & pull request** button on GitHub. Check that the base branch says `uat`.) In the pull request:

- Write what you changed and how to test it. Add a screenshot for screen changes. `Closes #4` links the issue (it is closed when the change reaches the default branch, so close it by hand after the merge into `uat` if needed)
- Ask at least one teammate to review. Fix their comments with new commits on the same branch
- Merge with **Merge pull request** only after the checks pass and someone approved
- Then delete the branch and update your own copy: `git switch uat`, `git pull`, `git branch -d feat/4-healthkit-steps`

### Release to production

When the team has tested `uat` and agrees it is ready:

```bash
gh pr create --base main --head uat --title "release: week 3 features" --body "UAT done by <name> on <date>. Checked: ..."
```

One teammate reviews and approves. After the merge, update your copy: `git switch main`, `git pull`.

### Keep your branch up to date

```bash
git fetch origin
git rebase origin/uat       # or: git merge origin/uat
```

If Git reports a conflict, open the files, keep the right lines, remove the `<<<<<<<` markers, then `git add` the files and `git rebase --continue`.

## 9. Problems and fixes

| Problem | Fix |
|---|---|
| "Cannot reach the server" on sign-in | The back end is not running, or `EXPO_PUBLIC_API_URL` is wrong. Open `<API URL>` in a browser: it should show `Hello World!` |
| Google sign-in fails | Use `http://localhost:8081`, not an IP address. Allow pop-ups for the page |
| No email code | Check spam. The code is valid 10 minutes. Press **Send a new code**. Or run the back end with `MAIL_DRY_RUN=true` and read the code in its terminal |
| Changed `.env.local` but nothing changed | `npx expo start --clear` |
| Phone cannot connect | Same Wi-Fi, VPN off, firewall allows 8081 and 3000, API URL uses the PC address |
| `Need to install the following packages: expo` | You are not in the project folder. `cd` to it first (Command Prompt: `cd /d D:\path`) |
| New screen file not found by TypeScript | Start `npx expo start` once so it rebuilds the route types |
| Everything is broken after pulling | `npm install`, then `npx expo start --clear` |
