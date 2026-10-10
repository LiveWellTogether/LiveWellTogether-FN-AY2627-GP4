# LiveWellTogether – Git、兩個 Repo 同 GitHub Project 完整指南

> 目標:**前端 repo(fn)** 同 **後端 repo(bn)** 分開,用 Pull Request 合作,用 GitHub Project 板自動追蹤 User Story。
> 呢份文件由頭到尾做一次就得,唔使再翻之前嘅對話。

---

## 目錄

1. [整體圖](#1-整體圖)
2. [權限:點解要用 Organization](#2-權限點解要用-organization)
3. [步驟 A:開 Organization 同轉移 Repo](#3-步驟-a開-organization-同轉移-repo)
4. [步驟 B:電腦設定同下載 Repo](#4-步驟-b電腦設定同下載-repo)
5. [步驟 C:將現有代碼拆做兩個 Repo 並第一次上傳](#5-步驟-c將現有代碼拆做兩個-repo-並第一次上傳)
6. [日常工作流程](#6-日常工作流程每個功能都咁做)
7. [Issue 同 PR 模板](#7-issue-同-pr-模板)
8. [步驟 D:GitHub Project 板同自動化](#8-步驟-dgithub-project-板同自動化)
9. [步驟 E:自動測試(GitHub Actions)](#9-步驟-e自動測試github-actions)
10. [組員 Onboarding Checklist](#10-組員-onboarding-checklist)
11. [常見問題](#11-常見問題)
12. [安全規則](#12-安全規則)

---

## 1. 整體圖

```
GitHub Organization: livewell-group4
├── fn  (前端:React Native + Expo)      ← Pull Request → merge 入 main
├── bn  (後端:NestJS + PostgreSQL)      ← Pull Request → merge 入 main
└── Project 板「LiveWellTogether Board」  ← 同時管理 fn 同 bn 嘅 Issue / PR
```

| Repo | 內容 |
|---|---|
| **fn** | 現有 `apps/mobile` 嘅全部內容(放喺 repo 根目錄)、`docs/`、`.nvmrc`、`.editorconfig` |
| **bn** | 現有 `apps/api` 嘅全部內容、`docker-compose.yml`、`.env.example`、`.gitignore`、`.nvmrc`、`.editorconfig` |

> `fn` / `bn` 係你哋嘅簡稱。Repo 名可以改成更清楚嘅,例如 `livewell-fn`、`livewell-bn`(Settings → Rename)。

---

## 2. 權限:點解要用 Organization

| | 個人帳號 repo | Organization repo |
|---|---|---|
| Owner 人數 | **只有 1 個**(同學) | **可以有多個**(你同同學都係 Owner) |
| 其他人角色 | 只可以做 Collaborator,**冇 Admin** | Owner / Member,仲可以分 Team 權限 |
| 可唔可以改設定、刪 repo | 淨係 Owner | Owner 都可以 |
| 一個 Project 板管理兩個 repo | 麻煩 | 簡單 |

**結論**:你要同同學有一樣嘅最高權限,就要用 **Organization**(免費)。

---

## 3. 步驟 A:開 Organization 同轉移 Repo

### A1. 開 Organization(你做)
1. 登入 GitHub → 右上角 **+** → **New organization**。
2. 揀 **Free** 計劃。
3. Organization name:例如 `livewell-group4`(被佔用就改)。
4. Contact email 填你自己嘅;揀 **My personal account**;建立。

### A2. 邀請組員
Org → **People** → **Invite member**:

| 人 | 角色 |
|---|---|
| 你(PM)、同學(開 repo 嗰位) | **Owner** |
| 其餘 3 位組員 | **Member** |

### A3. 開 Team 管理 repo 權限(可選但建議)
Org → **Teams** → **New team** → 名 `developers`,加入所有組員。之後去每個 repo → **Settings → Collaborators and teams → Add teams** → 揀 `developers`,權限 **Write**。

### A4. 轉移現有嘅 fn、bn 兩個 repo 入 Org(同學做,因為係 repo owner)
每個 repo:**Settings → General → 最底 Danger Zone → Transfer ownership** → 輸入 Org 名同 repo 名確認。

轉移之後:舊網址會自動轉向新網址;Stars、Issues 全部保留。

### A5. 確認你有 Admin 權限
入 repo → 見到 **Settings** 分頁 = 你有 Admin / Owner 權限。見唔到就叫同學喺 Org 把你升做 Owner。

---

## 4. 步驟 B:電腦設定同下載 Repo

### B1. 設定 Git 身份(只做一次)
```bash
git config --global user.name "你嘅名"
git config --global user.email "你嘅 GitHub email 或 noreply email"
git config --global init.defaultBranch main
```
> 你部機已經設定咗 noreply email,可以直接跳過。

### B2. 登入 GitHub(只做一次)
最簡單:用 GitHub CLI(你部機已經有)。喺 terminal 打:
```bash
gh auth login
```
揀 **GitHub.com → HTTPS → Login with a web browser**,跟指示喺瀏覽器確認。

### B3. 下載兩個 Repo
```bash
cd D:\project
git clone https://github.com/<org>/<fn-repo>.git livewell-fn
git clone https://github.com/<org>/<bn-repo>.git livewell-bn
```
- 如果 repo 係**空嘅**,會見到 `You appear to have cloned an empty repository`,正常。
- 如果 repo 係**私有**,要確認你已經登入咗 GitHub。

---

## 5. 步驟 C:將現有代碼拆做兩個 Repo 並第一次上傳

> 現有本地資料夾 `D:\project\livewell-together` 係舊嘅 monorepo(未 commit 過)。**只複製、唔刪除**,舊嘅當備份。

### C1. 複製前端到 fn
PowerShell:
```powershell
# 前端主體(排除唔應該上傳嘅資料夾)
robocopy D:\project\livewell-together\apps\mobile D:\project\livewell-fn /E /XD node_modules .expo dist web-build
# 文件同共用設定
robocopy D:\project\livewell-together\docs D:\project\livewell-fn\docs /E
copy D:\project\livewell-together\.editorconfig D:\project\livewell-fn\
copy D:\project\livewell-together\.nvmrc D:\project\livewell-fn\
```
> `robocopy` 結束碼 0 至 7 都係成功,唔係錯誤。

### C2. 複製後端到 bn
```powershell
robocopy D:\project\livewell-together\apps\api D:\project\livewell-bn /E /XD node_modules dist
copy D:\project\livewell-together\docker-compose.yml D:\project\livewell-bn\
copy D:\project\livewell-together\.env.example D:\project\livewell-bn\
copy D:\project\livewell-together\.gitignore D:\project\livewell-bn\
copy D:\project\livewell-together\.editorconfig D:\project\livewell-bn\
copy D:\project\livewell-together\.nvmrc D:\project\livewell-bn\
```

### C3. 加 README
每個 repo 根目錄放一個 `README.md`,最少要有:項目名、邊個 repo(前端或後端)、點運行(指令)、同另一個 repo 嘅關係。
- fn 嘅運行步驟已經喺 `docs/SETUP-AND-REVIEW-CHECKLIST.md` 入面。
- bn 嘅運行步驟:`npm install` → `docker compose up -d db` → `npm run start:dev`。

### C4. 第一次上傳(兩個 repo 各做一次)

**情況 1:repo 係空嘅(冇 `main`)** → 第一次直接推去 `main`:
```bash
cd D:\project\livewell-fn
git status                       # 確認冇 node_modules、冇 .env
git add .
git commit -m "chore: initial scaffold"
git branch -M main
git push -u origin main
```
`bn` 同樣做(`cd D:\project\livewell-bn`)。

**情況 2:repo 已有 README / `main`** → 唔好直接推 main,開分支:
```bash
cd D:\project\livewell-fn
git pull origin main
git switch -c chore/initial-scaffold
git add .
git commit -m "chore: initial scaffold"
git push -u origin chore/initial-scaffold
```
然後去 GitHub 按 **Compare & pull request** 開 PR。
如果撞到同名檔案(例如 `.gitignore`、`README.md`)有衝突,貼錯誤出嚟再處理。

### C5. 上傳前最後檢查
```bash
git status
git diff --cached --stat
```
**絕對唔可以出現**:`.env`、`node_modules/`、`*.key`、任何密碼或 token。

---

## 6. 日常工作流程(每個功能都咁做)

```
Issue (User Story)  →  開分支  →  寫 code + commit  →  push  →  開 PR (Closes #N)
        →  CI 綠燈  →  組員 review  →  Squash and merge  →  Issue 自動關閉,板上變 Done
```

### 6.1 開工前先更新
```bash
git switch main
git pull
git switch -c feat/US3-recipe-list
```

### 6.2 分支命名
| 前綴 | 用途 | 例子 |
|---|---|---|
| `feat/` | 新功能 | `feat/US3-recipe-list` |
| `fix/` | 修 bug | `fix/login-keyboard-overlap` |
| `docs/` | 文件 | `docs/update-readme` |
| `chore/` | 雜項、設定 | `chore/add-ci` |
| `test/` | 測試 | `test/auth-service` |

規則:英文細楷、用 `-` 連接、帶 User Story 編號。

### 6.3 Commit 訊息(Conventional Commits)
格式:`類型(範圍): 描述`

| 類型 | 意思 |
|---|---|
| `feat` | 新功能 |
| `fix` | 修 bug |
| `docs` | 文件 |
| `style` | 排版,冇邏輯改動 |
| `refactor` | 重構 |
| `test` | 測試 |
| `chore` | 雜項、設定、依賴 |

例子:
```
feat(mobile): add recipe list with price filter
fix(api): return 401 for expired token
docs: add setup checklist
```
一個 commit 做一件事,description 用現在式、英文。

### 6.4 提交同推送
```bash
git add .
git status                 # 睇清楚準備提交咩
git commit -m "feat(mobile): add recipe list"
git push -u origin feat/US3-recipe-list     # 第一次;之後直接 git push
```

### 6.5 開 PR
1. GitHub 會出現 **Compare & pull request**,按佢。
2. 標題跟 commit 格式。
3. 描述最後寫 **`Closes #12`**(`12` 係 Issue 編號)。
4. 右邊 **Reviewers** 揀一位組員。
5. 等 CI 綠燈 + 至少 1 人 Approve → 揀 **Squash and merge**。

### 6.6 Merge 後
```bash
git switch main
git pull
git branch -d feat/US3-recipe-list
```

### 6.7 如果 `main` 有更新,令你嘅分支追上
```bash
git switch feat/US3-recipe-list
git fetch origin
git rebase origin/main
# 如果有衝突:改好檔案 → git add <檔案> → git rebase --continue
git push --force-with-lease
```
> `--force-with-lease` 比 `--force` 安全。**只可以對自己嘅分支用,絕對唔好對 `main` 用。**

### 6.8 規則
- **唔直接推 `main`**,一律經 PR。
- 一個 PR 只做一件事,細啲方便 review。
- 睇到組員 PR 都要 review,唔好只係 merge 自己嘅。

---

## 7. Issue 同 PR 模板

放喺**每個 repo**。

### 7.1 User Story Issue 模板
檔案:`.github/ISSUE_TEMPLATE/user-story.yml`
```yaml
name: User Story
description: 一個 User Story 或功能
title: "[US] "
labels: ["user-story"]
body:
  - type: input
    id: story-id
    attributes:
      label: Story ID
      placeholder: US3
    validations:
      required: true
  - type: textarea
    id: story
    attributes:
      label: User story
      description: As a [persona], I want to [action], so that [benefit].
    validations:
      required: true
  - type: textarea
    id: acceptance
    attributes:
      label: Acceptance criteria
      description: 做到乜先算完成(用 checklist)
      placeholder: |
        - [ ] ...
        - [ ] ...
    validations:
      required: true
  - type: dropdown
    id: priority
    attributes:
      label: Priority (MoSCoW)
      options: [Must, Should, Could]
    validations:
      required: true
```

### 7.2 Bug 模板
檔案:`.github/ISSUE_TEMPLATE/bug.yml`
```yaml
name: Bug
description: 發現問題
title: "[Bug] "
labels: ["bug"]
body:
  - type: textarea
    id: what
    attributes:
      label: 發生咗乜事
    validations:
      required: true
  - type: textarea
    id: steps
    attributes:
      label: 重現步驟
      placeholder: |
        1. ...
        2. ...
    validations:
      required: true
  - type: input
    id: env
    attributes:
      label: 環境
      placeholder: iPhone 15 / Expo Go / 網頁 Chrome
```

### 7.3 PR 模板
檔案:`.github/pull_request_template.md`
```markdown
## 做咗乜
<!-- 簡單講 -->

## 相關 Issue
Closes #

## 點測試
<!-- 步驟或指令 -->

## Checklist
- [ ] 本地 `npx tsc --noEmit` 同 `npm run lint` 通過
- [ ] 冇提交 `.env`、密碼或 token
- [ ] 有更新文件(如需要)
- [ ] 有截圖(如果係介面改動)
```

---

## 8. 步驟 D:GitHub Project 板同自動化

### D1. 開 Project
1. 去 **Organization 頁面 → Projects → New project**。
2. 揀 **Board** 模板,名稱 `LiveWellTogether Board`。

### D2. 連接兩個 repo
- 方法 1:喺 **fn** 同 **bn** 各自嘅 **Projects 分頁 → Link a project** → 揀呢個板。
- 方法 2:喺 Project 嘅設定頁加 repository。

### D3. 欄位(Fields)
Project 右上角 **⋯ → Settings → + New field**:

| 欄位 | 類型 | 選項 |
|---|---|---|
| **Status** | Single select(內置) | Todo、In progress、In review、Done |
| **Sprint** | Iteration | 每個 1 星期 |
| **Priority** | Single select | Must、Should、Could |
| **Story ID** | Text | US1 … US10 |
| **Area** | Single select | Frontend、Backend、Design、Security、Docs |

### D4. 視圖(Views)
- **Board**:按 Status 分欄。
- **Table**:按 Sprint 分組,顯示 Priority、Assignee。
- **Roadmap**:睇 Sprint 時間線。

### D5. 自動化(內置 Workflows)
Project 右上角 **⋯ → Workflows**,逐個開啟:

| Workflow | 設定 | 效果 |
|---|---|---|
| **Auto-add to project** | 揀 `fn` repo,Filter:`is:issue,pr is:open` | 新 Issue / PR 自動入板 |
| **Auto-add to project**(再開一個) | 揀 `bn` repo,同樣 Filter | 後端 Issue / PR 都入板 |
| **Item added to project** | Set **Status = Todo** | 新項目預設 Todo |
| **Pull request linked to issue** | Set **Status = In progress** | 開 PR 後自動變進行中 |
| **Pull request merged** | Set **Status = Done** | merge 後自動完成 |
| **Item closed** | Set **Status = Done** | Issue 關閉就 Done |
| **Auto-close issue** | When Status = Done | 板上拉去 Done 會自動關 Issue |

> **注意**:免費計劃嘅 Auto-add 數量可能有上限(兩個 repo 要兩個)。如果第二個開唔到,用下面 D6 嘅 GitHub Actions 方法補上。

### D6. 後備:用 GitHub Actions 自動入板
1. 生成一個 **Personal Access Token (classic)**:GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate。權限勾 **`project`**(同 `repo` 如果係私有 repo)。**複製 token,只會顯示一次。**
2. 喺 repo → **Settings → Secrets and variables → Actions → New repository secret**:名 `ADD_TO_PROJECT_PAT`,貼上 token。
3. 加檔案 `.github/workflows/add-to-project.yml`:
```yaml
name: Add to project
on:
  issues:
    types: [opened]
  pull_request:
    types: [opened]

jobs:
  add:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/add-to-project@v1.0.2
        with:
          project-url: https://github.com/orgs/<ORG名>/projects/<板編號>
          github-token: ${{ secrets.ADD_TO_PROJECT_PAT }}
```
> 板編號睇 Project 網址最後嗰個數字。`actions/add-to-project` 嘅版本號請喺佢 GitHub 頁面確認最新版。Token 唔可以寫入 repo,只可以放 Secret。

### D7. 用 Project 嘅標準流程
1. PM 將 Task 1 嘅 **10 個 User Story**(US1 至 US10)逐個開成 Issue(用模板),填 Story ID、Priority。
2. 按 Task 1 嘅 Sprint 計劃,拉每個 Issue 去對應 **Sprint**(Sprint 1:US1、US2、US10;Sprint 2:US3、US4、US5;Sprint 3:US6、US8、US9;Sprint 4:US7)。
3. 每個 Story 按「Story splitting」再開細 Issue(例如 US3A 至 US3D),主 Issue 用 checklist 列出子 Issue。
4. 組員 assign 自己,開分支做,PR 寫 `Closes #N`。
5. 每次 Sprint 會議睇 Board 同 Roadmap,呢個就係 **Task 3 / 簡報**可以用嘅證據。

---

## 9. 步驟 E:自動測試(GitHub Actions)

每個 repo 加 `.github/workflows/ci.yml`。

### fn(前端)
```yaml
name: CI
on:
  push:
    branches: [main]
  pull_request:

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version-file: .nvmrc
          cache: npm
      - run: npm ci
      - run: npx tsc --noEmit
      - run: npm run lint
```

### bn(後端)
```yaml
name: CI
on:
  push:
    branches: [main]
  pull_request:

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version-file: .nvmrc
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm test
      - run: npm run build
```

> 如果 GitHub 提示 action 版本太舊,更新到佢建議嘅新版本。
> **私有 repo 嘅 Branch protection(必須 CI 通過先可以 merge)**:免費計劃可能冇呢個功能,要付費計劃或者 GitHub Education。如果冇,就用團隊約定:**CI 唔綠就唔 merge**。可以去 GitHub Education 申請學生免費計劃睇下。

---

## 10. 組員 Onboarding Checklist

每位組員第一次做:
- [ ] 有 GitHub 帳號,接受咗 Org 邀請
- [ ] 裝 Git、Node 24 LTS、編輯器(見 `docs/SETUP-AND-REVIEW-CHECKLIST.md`)
- [ ] `gh auth login` 登入成功
- [ ] `git clone` 兩個 repo(前端同學至少 fn;後端同學至少 bn)
- [ ] 試開一個分支、commit、push、開一個 PR(改 README 一個字都得),等人 review 同 merge
- [ ] 喺 Project 板見到自己嘅 Issue,可以拉 Status

---

## 11. 常見問題

| 問題 | 原因 / 解決 |
|---|---|
| `Permission denied` / `403` | 未有寫入權限。叫 Owner 喺 Org 加你入 Team,或者設做 Collaborator |
| `Authentication failed` | 未登入。行 `gh auth login` |
| `fatal: refusing to merge unrelated histories` | 本地同遠端冇共同歷史。先 `git pull origin main`,或者重新 clone 再複製檔案 |
| PR 話 `There isn't anything to compare` | 分支同 `main` 冇共同歷史,或者冇新 commit。確認係由 `main` 開分支 |
| `push rejected (non-fast-forward)` | 遠端有新 commit。`git pull --rebase` 再 push |
| 出現 `LF will be replaced by CRLF` | Windows 換行符警告,可以忽略 |
| 唔小心 commit 咗 `.env` 或 token | **立即**將該密碼 / token 作廢重新生成,再處理 repo。只刪檔案**唔夠**,歷史仍然有 |
| 一個 `git add .` 就加咗好多檔案 | 先行 `git status`。用 `git restore --staged <檔案>` 取消 |
| 想放棄剛才改動 | `git restore <檔案>`(小心:會失去未提交嘅修改) |
| 轉移 repo 後本地 `git push` 失敗 | 更新遠端網址:`git remote set-url origin <新網址>` |
| Auto-add 開到第二個唔得 | 免費版上限,改用 D6 嘅 Actions 方法 |
| Project 板見唔到某個 repo 嘅 Issue | 確認 repo 已 Link 到板,同 Auto-add 嘅 Filter 冇寫錯 |

---

## 12. 安全規則

1. **絕對唔 commit**:`.env`、密碼、API key、token、私鑰(`*.key`、`*.p12`、`*.jks`)。
2. 秘密只放 **GitHub Secrets** 或本地 `.env`(已經喺 `.gitignore`)。
3. 每次 commit 前行 `git status` 同 `git diff --cached --stat`。
4. 開啟 **Secret scanning**(Settings → Code security),如果你嘅計劃有提供。
5. Token 要設最細權限同到期日。
6. 一個人離開團隊就移除佢嘅權限。

---

## 附錄:你而家嘅進度

| 步驟 | 狀態 |
|---|---|
| 開 Organization | ⬜ |
| 邀請組員、同學做 Owner | ⬜ |
| fn、bn 轉移入 Org | ⬜ |
| 你確認有 Admin 權限 | ⬜ |
| `gh auth login` | ⬜ |
| clone 兩個 repo | ⬜ |
| 複製代碼、第一次上傳 | ⬜ |
| 加 Issue / PR 模板 | ⬜ |
| 開 Project 板、Link 兩個 repo | ⬜ |
| 開自動化 Workflows | ⬜ |
| 加 CI | ⬜ |
