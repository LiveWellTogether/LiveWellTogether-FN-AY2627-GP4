# LiveWellTogether – 環境設定同畫面 Review Checklist

Group 4 · Challenge 8 Global Health · 手機 / 網頁 App(React Native + Expo)

> 目前階段:**UI-first**。畫面用假資料,未連後端。個人檔案同設定(語言、字體、無障礙)會存喺裝置;飲食同運動記錄只存喺記憶體,關閉 App 就清空。
> 品牌名稱統一寫成 **LiveWellTogether**(一個字)。App 預設淺色(白色)背景。

---

## 0. 打開呢個 project 之前要先裝咩

| # | 要裝 | 版本 / 備註 | 點檢查 |
|---|---|---|---|
| 1 | **Node.js LTS** | **24.15 或以上**(建議 24.21.0)。用 [nvm-windows](https://github.com/coreybutler/nvm-windows) 裝:`nvm install 24.21.0` 再 `nvm use 24.21.0` | `node -v` |
| 2 | **npm** | 隨 Node 一齊裝,不用另外裝 | `npm -v` |
| 3 | **Git** | 任何近期版本 | `git --version` |
| 4 | **編輯器** | Cursor 或 VS Code。建議裝 ESLint、Prettier、GitLens、Expo Tools | |
| 5 | **Expo Go**(手機) | iPhone:App Store;Android:Google Play | |
| 6 | **Expo 帳號** | 免費,[expo.dev](https://expo.dev) 註冊。要為帳號設定一個密碼(用 Google 註冊要用 Forgot password 設定) | `npx expo login` |
| 7 | **GitHub 帳號** | 要被邀請加入 repo | |
| 8 | **同一個 WiFi / 路由器** | 電腦同手機要喺同一個網絡 | |
| 9 | Docker Desktop | **暫時唔需要**。之後做後端(PostgreSQL)先用 | `docker --version` |

> 注意:Node 版本太舊(例如 22.17)或太新(25,非 LTS)都可能出現安裝錯誤。請用 24 LTS。項目根目錄有 `.nvmrc`,內容係 `24`。

---

## 1. 第一次打開同運行

```bash
# 1. 下載 project
git clone <repo-url>
cd livewell-together/apps/mobile

# 2. 安裝依賴(只做一次;之後每次有人加新套件都要再行一次)
npm install

# 3. 登入 Expo(只做一次)
npx expo login

# 4. 啟動
npx expo start
```

啟動後:

- 按 **`w`**:喺瀏覽器開網頁版(`http://localhost:8081`)。
- **iPhone**:用相機 App 掃 terminal 嘅 QR code,選「在 Expo Go 中打開」。
- **Android**:開 Expo Go,點「Scan QR code」。
- 按 **`r`** 重新載入,按 **`Ctrl+C`** 停止。

> 今次更新加咗新套件(`i18next`、`react-i18next`、`react-native-svg`、`@react-native-async-storage/async-storage`)。**舊 clone 要重新行 `npm install`,然後重啟 `npx expo start`。**

### 如果 QR code 用咗錯嘅 IP(手機 request timeout)

電腦裝咗 VMware、WSL 或 VPN 時,Expo 可能揀錯網絡卡。先用 `ipconfig` 睇你嘅 LAN IP(例如 `192.168.50.99`),然後:

```bat
:: cmd
set REACT_NATIVE_PACKAGER_HOSTNAME=192.168.50.99
npx expo start
```

```powershell
# PowerShell
$env:REACT_NATIVE_PACKAGER_HOSTNAME="192.168.50.99"
npx expo start
```

Terminal 顯示嘅地址應該係 `exp://<你嘅 LAN IP>:8081`。

### 常見問題

| 問題 | 原因 / 解決 |
|---|---|
| 手機顯示 request timeout | Metro 用咗錯 IP,用上面 `REACT_NATIVE_PACKAGER_HOSTNAME`;同時關閉 VPN;確認同一個 WiFi |
| "You need to be signed in to Expo Go" | 行 `npx expo login`,Expo Go 亦要登入同一個帳號 |
| `npm install` 出現 `Cannot read properties of null (reading 'edgesOut')` | Node / npm 版本問題,換成 Node 24 LTS |
| `npm expo start` 話 Unknown command | 要用 **`npx`**,唔係 `npm` |
| 出現 `Unable to resolve "i18next"` 之類 | 未行 `npm install` |
| 仍然連唔到 | 試 `npx expo start --tunnel`,或者喺 Windows 防火牆允許 Node.js |

---

## 2. 用咩 account 登入?

**暫時冇真正嘅帳號。** 登入同註冊畫面只做檢查,未連後端:

| 畫面 | 點樣入到去 |
|---|---|
| **Log in** | 任何格式正確嘅 email + 任何非空密碼,例如 `test@example.com` / `password123` |
| **Create account** | 格式正確嘅 email + 符合全部密碼要求(8 至 64 字、大小寫英文、數字、特殊符號、唔係常見密碼)+ 兩次密碼一致 + 打開兩個同意開關(**未打開之前「Create account」掣係灰色,撳唔到**)。例如 `Abcdef1!` |

連上後端之後(Sprint 1),先會有真正嘅註冊同登入。

---

## 3. 畫面 Review Checklist

每個畫面做完測試,逐項剔。有問題請寫「畫面 X 第 Y 項」。

### 全部畫面(通用)
- [ ] 背景係白色,標題、副標題同提示文字置中
- [ ] 「LiveWellTogether」係一個字
- [ ] 手機設定成深色模式,App 仍然係白色
- [ ] 開場、登入、註冊右上角有地球 icon,顯示現時語言(預設 **English**),點開可揀 English / 繁體中文,切換後所有文字(包括食譜同運動內容)即時變;「我的」亦有語言選項
- [ ] 開場、登入、註冊都有 App logo(綠色圓形,心形加嫩芽)

### 畫面 1:開場頁(`app/index.tsx`)
**目的**:打開 App 時播放約 2 秒品牌動畫,介紹四個賣點,之後自動去登入頁。
**功能**:LiveWellTogether 標題,再逐行淡入四句說明;完成後自動跳去 Login(如果仲保持登入就直接去 Home)。
- [ ] 動畫約 2 秒,四句逐句出現
- [ ] 播完自動去登入頁,唔需要撳任何掣
- [ ] 手機開咗「減少動態效果」時,動畫簡化但仍然會跳轉
- [ ] 如果上次揀咗「保持登入」,直接去 Home

### 畫面 2:Log in(`login.tsx`)
**目的**:已有帳戶嘅用戶登入。
**功能**:Email、密碼、「記住我的電郵」、「保持登入 30 日」、底部連去註冊、右上角語言選擇。
- [ ] 空白提交出紅色提示
- [ ] 開「記住我的電郵」,登出後再返嚟,電郵已經預先填好
- [ ] 開「保持登入 30 日」,關閉 App 再開,直接去 Home
- [ ] 最底有「註冊帳戶」連結,點擊去註冊頁
- [ ] 語言切換有效

### 畫面 3:Create account(`register.tsx`)
**目的**:建立帳戶,並取得條款同健康資料嘅同意(US1、US10)。
**功能**:Email、密碼、確認密碼、密碼要求清單(即時打剔)、兩個同意開關、條款同私隱政策彈窗。
- [ ] 密碼要求清單:輸入時即時由 ○ 變 ✓
- [ ] 常見密碼(例如 `password123`)會被擋
- [ ] 確認密碼不一致有提示
- [ ] 點《使用條款》彈出條款全文,點《私隱政策》彈出私隱政策,有「關閉」按鈕
- [ ] 兩個同意開關冇全部打開,「Create account」掣係灰色同撳唔到
- [ ] 底部有「登入」連結,點擊去登入頁
- [ ] 成功註冊後去 Profile 設定

### 畫面 4:建立 Profile 3 步(`profile-setup.tsx`)
**目的**:收集個人資料,令目標同建議適合用戶(US1、US5)。
**功能**:
1. 年齡組別(10 組,由 13 歲以下到 75 歲以上)、性別(選填)、有冇吸煙、目標
2. 飲食預算、飲食需要(選填)
3. 運動偏好、身高體重(選填,**只限 18 歲以上**)
- [ ] 第 1 步:年齡、吸煙、至少一個目標未揀,「下一步」係灰色;性別可以唔揀
- [ ] 揀「13 歲以下」或「13 至 15 歲」出現家長帳戶提示
- [ ] 揀「65 至 74」或「75 歲或以上」出現簡易模式提示
- [ ] 吸煙揀「有」出現 NHS 戒煙連結
- [ ] 第 3 步:運動偏好用「邊種運動最啱你」嘅問法,冇盤問身體狀況
- [ ] 第 3 步:18 歲以下唔會見到身高體重;18 歲或以上見到,而且超出範圍會有提示
- [ ] 第 3 步冇「Use larger text」(已搬去「我的」)
- [ ] 返回後已揀嘅選項保留

### 畫面 5:Home 今日目標(`(tabs)/home.tsx`)
**目的**:一個畫面睇晒今日 3 個小目標(US2)。
**功能**:根據 Profile 自動生成目標;點擊剔選;進度條;快捷按鈕。簡易模式只剩一個大按鈕。
- [ ] 顯示 3 個目標,點擊可剔 / 取消,進度條同步
- [ ] 全部剔完出現「做得好」
- [ ] 運動偏好揀「坐著做」,運動目標變成椅上運動
- [ ] 簡易模式下只有「記錄飲食」一個按鈕

### 畫面 6:Meals 食譜列表(`(tabs)/meals.tsx`)
**目的**:搵平價又適合自己飲食嘅食譜(US3)。
**功能**:搜尋、價錢篩選、飲食篩選(預設跟 Profile)、每份成本、低碳標籤。簡易模式隱藏篩選。
- [ ] 搜尋、價錢同飲食篩選有效
- [ ] 冇結果出提示
- [ ] 簡易模式隱藏搜尋同篩選
- [ ] 點食譜去詳情

### 畫面 7:食譜詳情(`recipe/[id].tsx`)
**目的**:睇材料、做法同成本,並加入飲食記錄(US3、US4)。
- [ ] 資料同列表一致,切換語言後材料同做法跟住變
- [ ] 加入後跳去飲食記錄,見到該項
- [ ] 頂部有返回箭咀

### 畫面 8:飲食記錄(`meal-log.tsx`)
**目的**:記錄食咗乜,同 NHS 5 A Day 指引對比(US4)。
- [ ] 食譜加入後蔬果份數正確
- [ ] 加水後杯數加 1
- [ ] 自訂項目留空時「加入」禁用
- [ ] 刪除後數字即時更新

### 畫面 9:Move 運動列表同計時(`(tabs)/move.tsx`、`activity/[id].tsx`)
**目的**:揀適合自己能力嘅運動並計時(US5)。
- [ ] 運動偏好揀「坐著做」時,預設係溫和級別並打開椅上開關
- [ ] 計時開始 / 暫停 / 重設正常,歸零顯示「做得好」
- [ ] 「記錄為已完成」後 Home 嘅活動分鐘增加
- [ ] 有「並非醫療建議」提示
- [ ] 簡易模式隱藏級別同椅上篩選

### 畫面 10:Me 設定(`(tabs)/me.tsx`)
**目的**:設定無障礙、語言同管理私隱(US5、US10)。
**功能**:Profile 摘要、**簡易模式**、**較大字體**、**高對比**、**色弱友善顏色**、語言、使用條款、私隱政策、匯出資料、兩步確認刪除帳戶、登出。
- [ ] 開「簡易模式」:字體同按鈕明顯變大
- [ ] 開「較大字體」:全 App 字變大
- [ ] 開「高對比」:顏色對比增強
- [ ] 開「色弱友善顏色」:綠色變藍色,紅色變橙色
- [ ] 關閉 App 再開,以上設定仍然保留
- [ ] 條款同私隱政策連結有彈窗
- [ ] 匯出顯示你嘅資料;刪除要先確認,確認後返登入頁且資料清空
- [ ] 登出後去登入頁,「保持登入」已失效

---

## 4. 已知問題同未做

- 飲食同運動記錄唔會永久保存,要等後端。
- 食譜價錢同運動資料係**示範用假資料**。
- 語言:現時有 English 同繁體中文。簡體中文同其他語言要加新語言檔(`src/i18n/locales/`)。App 預設英文,用戶自己揀嘅語言會被記住。
- 私隱政策同使用條款係**草稿**,冇經律師審閱,有 `[ ]` 要補(團隊電郵、保存期限、託管供應商)。
- 「保持登入」暫時只係記住一個標記,真正嘅登入憑證要等後端同安全儲存。
- 未做:提醒(US8)、進度圖表(US6)、家庭群組(US7)、Under 16 家長帳戶連結、忘記密碼。
- 未用真機完整測試。網頁版已檢查過登入、註冊、Profile、Home、Meals、食譜、飲食記錄、運動、Me 畫面,冇控制台錯誤。

## 5. 全部版面總表(目的、功能、入口位置)

| # | 版面 | 檔案 | 入口位置(點樣打開) | 目的 | 主要功能 |
|---|---|---|---|---|---|
| 1 | 開場 | `index.tsx` | 開 App 即見;30 天內有登入會 2 秒後自動入 Home | 品牌介紹、分流 | 動畫標語、Create account / Log in、Aa、語言 |
| 2 | 註冊 | `register.tsx` | 開場 → Create account;登入頁底部連結 | 開帳戶 | 電郵、密碼規則、確認密碼、兩個同意開關、條款全文 |
| 3 | 登入 | `login.tsx` | 開場 → Log in;註冊頁底部連結 | 返入 App | 記住電郵、保持登入 30 天、忘記密碼連結 |
| 4 | 忘記密碼 | `forgot-password.tsx` | 登入頁 → 忘記密碼 | 重設密碼 | 輸入電郵,有冇註冊都顯示同一句 |
| 5 | Profile 設定(3 步) | `profile-setup.tsx` | 註冊成功後自動進入 | 收集個人資料 | 年齡組、性別、身高體重、吸煙、活動能力、飲食偏好 |
| 6 | Home | `(tabs)/home.tsx` | 底部 Tab 1 | 每日總覽 | 3 個目標打剔、連續打卡、記錄一餐、查看我的進度、搵食譜、運動 |
| 7 | Meals | `(tabs)/meals.tsx` | 底部 Tab 2;Home →「搵食譜」 | 搵平價食譜 | 搜尋、價錢、飲食類型、只顯示低碳、只顯示收藏 |
| 8 | Move | `(tabs)/move.tsx` | 底部 Tab 3;Home →「開始運動」 | 搵合適運動 | 按活動能力列出運動 |
| 9 | Family | `(tabs)/family.tsx` | 底部 Tab 4 | 家庭互相鼓勵 | 建立/加入群組(示範)、邀請碼、挑戰、排行榜、預設訊息、積分分享 |
| 10 | Me | `(tabs)/me.tsx` | 底部 Tab 5 | 帳戶中心 | 進度、編輯檔案、提醒、無障礙、語言、條款/私隱、匯出、刪除、登出 |
| 11 | 食譜詳情 | `recipe/[id].tsx` | Meals → 點某個食譜 | 睇做法同成本 | 每份成本、材料、步驟、收藏、記入餐單 |
| 12 | 運動詳情 | `activity/[id].tsx` | Move → 點某個運動 | 睇運動內容 | 時長、步驟、完成記錄 |
| 13 | 飲食記錄 | `meal-log.tsx` | Home →「記錄一餐」;食譜詳情 → 記入餐單 | 記錄每日食物 | 新增、編輯自訂記錄、刪除 |
| 14 | 我的進度 | `progress.tsx` | Home →「查看我的進度」;Me → 最頂掣 | 睇成果 | 連續打卡、七日圖表、積分、7 個徽章、本週低碳餐 |
| 15 | 提醒 | `reminders.tsx` | Me →「提醒」 | 準時提醒 | 飲食、飲水、運動開關同時間(只限手機) |
| 16 | 編輯檔案 | `profile-edit.tsx` | Me →「編輯檔案」 | 修改個人資料 | 同 Profile 設定,預先填好 |
| 17 | 條款/私隱彈窗 | `legal-modal.tsx` | 註冊頁連結;Me 底部連結 | 法律文件 | 中英文全文 |
| 18 | 無障礙面板(Aa) | `quick-settings.tsx` | 開場/登入/註冊左上角 Aa;登入後 Me 內 | 調整顯示 | 大字、高對比、色弱、簡易(長者)模式 |

語言(地球圖示)喺開場/登入/註冊右上角;登入後喺 Me 內。
