import type { LanguageCode } from '@/i18n';

export type LegalSection = { heading: string; paragraphs: string[] };
export type LegalDocument = {
  title: string;
  sections: LegalSection[];
};
export type LegalKind = 'terms' | 'privacy';

/** Last change to these texts. Update it with every change. */
export const LEGAL_UPDATED = '2026-10-19';

/**
 * Who to contact. Replace with the Group 4 shared mailbox once it exists; it appears in both texts.
 * TODO(SEC-03): add the shared contact email before any public release.
 */
const CONTACT = {
  en: 'the Group 4 project team (a contact email will be added before any public release)',
  'zh-Hant': 'Group 4 專題團隊（公開推出前會補上聯絡電郵）',
};

/**
 * DRAFT legal text for a university project (SEC-03). It has not been reviewed by a lawyer.
 * Main law: Hong Kong Personal Data (Privacy) Ordinance (Cap. 486). Users are worldwide, so
 * section 12 of the Privacy Policy covers users in the UK and the EU.
 * The English version is the main version; the Chinese version is a translation.
 * Keep the data list in step with the code (BN prisma/schema.prisma, FN src/state).
 */
export const LEGAL: Record<LanguageCode, Record<LegalKind, LegalDocument>> = {
  en: {
    terms: {
      title: 'Terms of Use',
      sections: [
        {
          heading: '1. About LiveWellTogether',
          paragraphs: [
            'LiveWellTogether is a free app that helps people build small, lasting healthy habits: a daily LiveWell score, three small goals a day, healthy recipes, groups with friends and family, and an optional AI weekly report.',
            'It is a student project created by Group 4 for a university module, run from Hong Kong. By creating an account you agree to these terms.',
            `Last updated: ${LEGAL_UPDATED}.`,
          ],
        },
        {
          heading: '2. Not medical advice',
          paragraphs: [
            'The app, the LiveWell score and the AI report give general healthy-living ideas only. They do not diagnose, treat or prevent any condition and do not replace advice from a doctor, dietitian or other health professional.',
            'Speak to a doctor before you change your diet or start new exercise, especially if you have a health condition, are pregnant, or take medicine. Stop exercising and get help if you feel pain, dizzy or short of breath.',
            'If you have a food allergy, always check the ingredients yourself.',
          ],
        },
        {
          heading: '3. Your account',
          paragraphs: [
            'Give us accurate information, including your date of birth, and keep your password private. Choose a strong password that you do not use anywhere else.',
            'You are responsible for what happens under your account. Tell us as soon as you think someone else has used it.',
          ],
        },
        {
          heading: '4. Age rules',
          paragraphs: [
            'You must be at least 13 to use the app. If you are under 18, a parent or guardian should agree to you using it. Linking a parent or guardian account is not available yet.',
            'The AI weekly report is only for users aged 18 or over.',
          ],
        },
        {
          heading: '5. Acceptable use',
          paragraphs: [
            'Do not misuse the app. For example, do not try to break into other accounts, overload or attack our systems, get around the AI monthly limit, copy the app, or use it for anything unlawful.',
            'Groups show only display names and check-in streaks. Do not use group names or display names to harass or upset anyone.',
          ],
        },
        {
          heading: '6. Recipes and AI reports',
          paragraphs: [
            'Recipes, photos and video links come from TheMealDB, an outside service. The cost level is our own rough guide. Prices change from place to place.',
            'AI reports are written automatically by an AI service (DeepSeek) from the numbers you recorded. They can be wrong or incomplete. Use your own judgement.',
            'Each account gets 5 free AI reports per calendar month. We may change this limit.',
          ],
        },
        {
          heading: '7. Availability and changes',
          paragraphs: [
            'This is a student project. We try to keep the app working but we cannot promise it will always be available or free from errors. We may change or stop features at any time.',
          ],
        },
        {
          heading: '8. Our responsibility',
          paragraphs: [
            'We do not exclude responsibility for death or personal injury caused by our negligence, for fraud, or for anything else the law does not allow us to exclude.',
            'Because the app is free and gives general information only, we are not responsible for decisions you make about your health based on it, as far as the law allows.',
          ],
        },
        {
          heading: '9. Ending your account',
          paragraphs: [
            'You can delete your account at any time in Settings > Delete my account. This removes your data as described in the Privacy Policy.',
            'We may suspend an account that breaks these terms.',
          ],
        },
        {
          heading: '10. Changes to these terms',
          paragraphs: [
            'If we change these terms in a way that matters, we will tell you in the app before the change starts. If you keep using the app after that, you accept the new terms.',
          ],
        },
        {
          heading: '11. Law and contact',
          paragraphs: [
            'These terms are governed by the law of the Hong Kong Special Administrative Region. If you live elsewhere, you keep any rights that the law of your country gives you and that cannot be taken away by agreement.',
            `Questions: ${CONTACT.en}.`,
          ],
        },
      ],
    },
    privacy: {
      title: 'Privacy Policy',
      sections: [
        {
          heading: '1. Who we are',
          paragraphs: [
            'LiveWellTogether is a student project created by Group 4 for a university module, run from Hong Kong. We decide how the personal data described here is used (we are the "data user" under the Hong Kong Personal Data (Privacy) Ordinance, Cap. 486).',
            `Contact: ${CONTACT.en}.`,
            `Last updated: ${LEGAL_UPDATED}.`,
          ],
        },
        {
          heading: '2. What we collect',
          paragraphs: [
            'Account: your email address. Your password is handled by Google Firebase Authentication and is never stored by us.',
            'Profile: display name, profile photo (optional), date of birth, sex (optional), height and weight (optional), activity preferences, how often you want to be active, main goal and daily step goal.',
            'Daily records: steps, walking distance, active minutes, sleep hours, water, meals (skipped, light, normal or heavy), mood, energy and weight (optional), with the date and whether they came from your phone or were typed in.',
            'Phone health data (only if you connect it): steps and walking distance read from Apple Health or Health Connect, and sent to our server. Heart rate is read and shown on your phone only; it is not sent to our server. We never write to your phone health app.',
            'Groups (Together): group names, group codes and who is in each group.',
            'AI reports (only if you turn on AI): your consent and when you gave it, the reports the AI wrote for you, and a usage log (time, size and cost of each request; no health data).',
            'Security: the devices you have verified (browser, operating system and phone model, and a scrambled device ID), and scrambled versions of sign-in codes and session tokens.',
            'Settings: units, time format and time zone. Language, text size, theme and reminder times are saved on your device only.',
            'We do not collect your address, phone number or exact location. We do not ask about smoking, religion or allergies.',
          ],
        },
        {
          heading: '3. Health information and your consent',
          paragraphs: [
            'Much of this information is about your health. We treat it as sensitive and only use it with your explicit consent, which we ask for when you create your account.',
            'Optional fields can be left empty and you can still use the app.',
            'You can withdraw your consent at any time by deleting your account. Withdrawing does not affect what we did before.',
          ],
        },
        {
          heading: '4. How we use it',
          paragraphs: [
            'To create your account and keep it secure, including two-step email verification on a new device.',
            'To work out your LiveWell score, your three small goals and your progress, and to show your check-in streak to the groups you join.',
            'To write AI reports, only if you turn on AI.',
            'To let you export or delete your data.',
            'We do not use your information for advertising, we do not sell it, and we do not use it to make decisions that have legal or similarly important effects on you.',
          ],
        },
        {
          heading: '5. AI weekly report (optional, 18+)',
          paragraphs: [
            'AI is off until you turn it on and agree on the consent screen. It is only available if you are 18 or over.',
            'For each report we send DeepSeek (an AI company in mainland China) only: your daily numbers for the last 7 days (steps, active minutes, sleep, water, meals, mood and energy) with the day of the week, the averages of the 7 days before, your age group, your step goal and your main goal.',
            'We never send your name, email, photo, date of birth, height, weight or any ID. Once the numbers are sent, we cannot get them back, and DeepSeek handles them under its own terms. We could not confirm how long DeepSeek keeps API data or whether it uses it for training.',
            'You can turn AI off at any time (AI report screen or Settings). If you change your date of birth to under 18, AI is turned off. Your past reports stay in your account until you delete the account.',
          ],
        },
        {
          heading: '6. Who we share it with',
          paragraphs: [
            'Service providers that run the app for us: AzureKaze Infotech Group Limited (our server and database, Hong Kong); Google (Firebase Authentication for sign-in, and Gmail to send sign-in codes); Vercel (hosting the web version); Microsoft Azure (test server and backups); DeepSeek (AI reports, only if you turn on AI).',
            'Other members of your groups see only your display name, your check-in streak and whether you checked in today. They never see your health records.',
            'Recipes come from TheMealDB. Our server asks TheMealDB for recipes; it does not send any personal data.',
            'We may disclose information if the law requires it.',
          ],
        },
        {
          heading: '7. Where your data is processed',
          paragraphs: [
            'Our server and database are in Hong Kong. Google, Vercel and Microsoft may process data in other countries. If you turn on AI, the summary numbers described in section 5 are processed by DeepSeek in mainland China.',
          ],
        },
        {
          heading: '8. Children and young people',
          paragraphs: [
            'The app is for people aged 13 and over. Groups only show display names and streaks, and there is no free-text chat. AI reports are not available to anyone under 18.',
          ],
        },
        {
          heading: '9. How long we keep it',
          paragraphs: [
            'We keep your information while your account is open. When you delete your account, your data is deleted from our database straight away. Backups, once they are set up, will be kept for no more than 30 days.',
            'Sign-in codes expire after a few minutes. A verified web browser is trusted for 30 days; a phone stays trusted until you remove it in Settings > Trusted devices.',
          ],
        },
        {
          heading: '10. Your rights',
          paragraphs: [
            'You can ask for a copy of your personal data and ask us to correct it. You can also see a copy at any time in Settings > Export my data, correct most of it in the app, and delete everything in Settings > Delete my account.',
            `To ask us, contact ${CONTACT.en}. We will reply within 40 days.`,
            'If you are not happy with how we handle your data, please tell us first. You can also complain to the Office of the Privacy Commissioner for Personal Data, Hong Kong (www.pcpd.org.hk).',
          ],
        },
        {
          heading: '11. How we keep it safe',
          paragraphs: [
            'Encrypted connections (HTTPS), sign-in through Firebase, a code by email on every new device, session tokens that change on every use, checks so people can only see their own data, limits on repeated attempts, and regular software updates. No system is completely secure, so please use a strong password.',
          ],
        },
        {
          heading: '12. If you are in the UK or the European Union',
          paragraphs: [
            'UK and EU data protection law (UK GDPR / GDPR) may also apply to you. Our legal basis for health data is your explicit consent; for account and security data, providing the app you asked for and keeping it secure.',
            'Your data is processed in Hong Kong and, if you turn on AI, in mainland China. There is no adequacy decision for these places; we rely on your explicit consent for these transfers, given at sign-up and on the AI consent screen.',
            'You also have the rights to erasure, to restrict or object to processing, and to data portability, and you can complain to your local data protection authority (in the UK, the Information Commissioner\'s Office, ico.org.uk).',
          ],
        },
        {
          heading: '13. Cookies and tracking',
          paragraphs: [
            'We do not use advertising or analytics trackers. The web version stores your settings and sign-in session in your browser so they are remembered next time.',
            'Reminders are scheduled on your phone. We do not send reminders from a server.',
          ],
        },
        {
          heading: '14. Changes to this policy',
          paragraphs: [
            'If we change this policy in a way that matters, we will tell you in the app before the change starts. If the AI consent text changes, we will ask for your consent again.',
          ],
        },
      ],
    },
  },

  'zh-Hant': {
    terms: {
      title: '使用條款',
      sections: [
        {
          heading: '1. 關於 LiveWellTogether',
          paragraphs: [
            'LiveWellTogether 是一個免費應用程式，協助你建立細小而持久的健康習慣：每日 LiveWell 分數、每日三個小目標、健康食譜、與親友組成群組，以及可選用的 AI 每週報告。',
            '這是 Group 4 為大學科目製作的學生專題，在香港營運。建立帳戶即表示你同意本條款。',
            `最後更新：${LEGAL_UPDATED}。`,
          ],
        },
        {
          heading: '2. 並非醫療建議',
          paragraphs: [
            '本應用程式、LiveWell 分數及 AI 報告只提供一般健康生活建議，不會診斷、治療或預防任何疾病，亦不能取代醫生、營養師或其他健康專業人員的意見。',
            '改變飲食或開始新運動前，請先諮詢醫生，特別是你有健康狀況、懷孕或正在服藥。如感到疼痛、頭暈或氣促，請停止運動並尋求協助。',
            '如你有食物敏感，請務必自行檢查材料。',
          ],
        },
        {
          heading: '3. 你的帳戶',
          paragraphs: [
            '請提供準確的資料（包括出生日期），並妥善保管密碼。請使用強度足夠、而且沒有在其他地方使用過的密碼。',
            '你須為帳戶內發生的事情負責。如懷疑有人使用了你的帳戶，請盡快通知我們。',
          ],
        },
        {
          heading: '4. 年齡規定',
          paragraphs: [
            '你必須年滿 13 歲才可使用本應用程式。未滿 18 歲人士應取得家長或監護人同意後使用。連結家長或監護人帳戶的功能尚未推出。',
            'AI 每週報告只供年滿 18 歲的用戶使用。',
          ],
        },
        {
          heading: '5. 可接受的使用方式',
          paragraphs: [
            '請勿濫用本應用程式，例如嘗試入侵他人帳戶、癱瘓或攻擊我們的系統、繞過 AI 每月次數限制、複製本應用程式，或作任何非法用途。',
            '群組只會顯示顯示名稱及連續打卡日數。請勿利用群組名稱或顯示名稱騷擾或冒犯他人。',
          ],
        },
        {
          heading: '6. 食譜及 AI 報告',
          paragraphs: [
            '食譜、相片及影片連結來自外部服務 TheMealDB。價錢級別只是我們的粗略參考，各地價錢不同。',
            'AI 報告由 AI 服務（DeepSeek）根據你記錄的數字自動撰寫，內容可能有錯或不完整，請自行判斷。',
            '每個帳戶每個月有 5 次免費 AI 報告。我們可能會更改此限制。',
          ],
        },
        {
          heading: '7. 服務供應與更改',
          paragraphs: ['這是一個學生專題。我們會盡力令應用程式正常運作，但不能保證它一直可用或沒有錯誤。我們可能隨時更改或停止某些功能。'],
        },
        {
          heading: '8. 我們的責任',
          paragraphs: [
            '對於因我們疏忽而導致的死亡或人身傷害、欺詐，以及法律不容許排除的責任，我們不會排除。',
            '由於本應用程式免費，並只提供一般資訊，在法律容許的範圍內，我們不對你根據它而作出的健康決定負責。',
          ],
        },
        {
          heading: '9. 終止帳戶',
          paragraphs: [
            '你可以隨時在「設定」>「刪除我的帳戶」刪除帳戶，資料會按私隱政策所述被移除。',
            '如帳戶違反本條款，我們可暫停該帳戶。',
          ],
        },
        {
          heading: '10. 條款的更改',
          paragraphs: ['如我們對本條款作出重要更改，會在更改生效前於應用程式內通知你。你在通知後繼續使用，即表示接受新條款。'],
        },
        {
          heading: '11. 適用法律與聯絡',
          paragraphs: [
            '本條款受香港特別行政區法律管轄。如你居於其他地方，你仍享有當地法律賦予、而不能以協議排除的權利。',
            `查詢：${CONTACT['zh-Hant']}。`,
          ],
        },
      ],
    },
    privacy: {
      title: '私隱政策',
      sections: [
        {
          heading: '1. 我們是誰',
          paragraphs: [
            'LiveWellTogether 是 Group 4 為大學科目製作的學生專題，在香港營運。我們決定本政策所述個人資料的用途，即香港《個人資料（私隱）條例》（第 486 章）所指的「資料使用者」。',
            `聯絡方式：${CONTACT['zh-Hant']}。`,
            `最後更新：${LEGAL_UPDATED}。`,
          ],
        },
        {
          heading: '2. 我們收集的資料',
          paragraphs: [
            '帳戶：你的電郵地址。密碼由 Google Firebase Authentication 處理，我們從不儲存你的密碼。',
            '個人資料：顯示名稱、個人相片（選填）、出生日期、性別（選填）、身高及體重（選填）、活動喜好、希望的活動頻率、主要目標及每日步數目標。',
            '每日記錄：步數、步行距離、活動分鐘、睡眠時數、飲水量、餐數（跳過、輕量、正常或豐盛）、心情、精神及體重（選填），連同日期及資料是來自手機還是手動輸入。',
            '手機健康資料（只限你選擇連接時）：從 Apple 健康或 Health Connect 讀取步數及步行距離，並傳送到我們的伺服器。心率只會在你的手機讀取及顯示，不會傳送到伺服器。我們從不寫入你手機的健康應用程式。',
            '群組（同行）：群組名稱、群組代碼及群組成員。',
            'AI 報告（只限你開啟 AI 時）：你的同意及同意時間、AI 為你撰寫的報告，以及使用記錄（每次請求的時間、大小及成本，不含健康資料）。',
            '安全：你已驗證的裝置（瀏覽器、作業系統、手機型號及經加密處理的裝置 ID），以及經加密處理的登入驗證碼和登入憑證。',
            '設定：單位、時間格式及時區。語言、字體大小、主題及提醒時間只儲存在你的裝置上。',
            '我們不會收集你的地址、電話號碼或確切位置，亦不會詢問吸煙、宗教或過敏資料。',
          ],
        },
        {
          heading: '3. 健康資料與你的同意',
          paragraphs: [
            '以上很多資料與你的健康有關。我們會把它們當作敏感資料處理，並只會在取得你明確同意後使用，同意會在你建立帳戶時徵求。',
            '選填的欄位可以留空，你仍然可以使用本應用程式。',
            '你可隨時透過刪除帳戶撤回同意。撤回同意不影響之前已進行的處理。',
          ],
        },
        {
          heading: '4. 我們如何使用資料',
          paragraphs: [
            '建立你的帳戶並保障其安全，包括在新裝置登入時以電郵驗證碼作兩步驗證。',
            '計算你的 LiveWell 分數、三個小目標及進度，並向你加入的群組顯示你的連續打卡日數。',
            '撰寫 AI 報告（只限你開啟 AI 時）。',
            '讓你匯出或刪除自己的資料。',
            '我們不會把你的資料用於廣告，不會出售，亦不會用來作出對你有法律影響或類似重大影響的決定。',
          ],
        },
        {
          heading: '5. AI 每週報告（選用，只限 18 歲或以上）',
          paragraphs: [
            '在你開啟 AI 並在同意畫面表示同意之前，AI 功能都是關閉的。此功能只供年滿 18 歲的用戶使用。',
            '每份報告我們只會向 DeepSeek（中國內地的 AI 公司）傳送：最近 7 日每日的數字（步數、活動分鐘、睡眠、飲水、餐數、心情及精神）連同星期幾、再之前 7 日的平均值、你的年齡組別、步數目標及主要目標。',
            '我們絕不會傳送你的姓名、電郵、相片、出生日期、身高、體重或任何 ID。數字一經傳送便無法取回，並由 DeepSeek 按其條款處理。我們未能確認 DeepSeek 會保存 API 資料多久，或會否用作訓練。',
            '你可隨時關閉 AI（在 AI 報告頁或「設定」）。如你把出生日期改為未滿 18 歲，AI 會自動關閉。以往的報告會保留在你的帳戶，直至你刪除帳戶。',
          ],
        },
        {
          heading: '6. 我們與誰分享資料',
          paragraphs: [
            '為我們運作服務的供應商：AzureKaze Infotech Group Limited（伺服器及資料庫，香港）；Google（Firebase Authentication 處理登入，以及 Gmail 寄出登入驗證碼）；Vercel（託管網頁版）；Microsoft Azure（測試伺服器及備份）；DeepSeek（AI 報告，只限你開啟 AI 時）。',
            '群組其他成員只會看到你的顯示名稱、連續打卡日數及今日是否已記錄，絕不會看到你的健康記錄。',
            '食譜來自 TheMealDB。我們的伺服器向 TheMealDB 取得食譜，不會傳送任何個人資料。',
            '如法律要求，我們可能會披露資料。',
          ],
        },
        {
          heading: '7. 資料處理地點',
          paragraphs: ['我們的伺服器及資料庫位於香港。Google、Vercel 及 Microsoft 可能在其他國家處理資料。如你開啟 AI，第 5 節所述的摘要數字會由中國內地的 DeepSeek 處理。'],
        },
        {
          heading: '8. 兒童與青少年',
          paragraphs: ['本應用程式供 13 歲或以上人士使用。群組只會顯示顯示名稱及連續打卡日數，亦沒有自由輸入文字的聊天功能。未滿 18 歲人士不能使用 AI 報告。'],
        },
        {
          heading: '9. 保存期限',
          paragraphs: [
            '帳戶開啟期間，我們會保存你的資料。你刪除帳戶時，資料會立即從我們的資料庫刪除。備份（設立後）最多保存 30 日。',
            '登入驗證碼數分鐘後便會失效。已驗證的網頁瀏覽器會被信任 30 日；手機會一直被信任，直至你在「設定」>「可信裝置」移除。',
          ],
        },
        {
          heading: '10. 你的權利',
          paragraphs: [
            '你可要求取得你的個人資料副本，並要求我們更正資料。你亦可隨時在「設定」>「匯出我的資料」查看副本、在應用程式內更正大部分資料，以及在「設定」>「刪除我的帳戶」刪除所有資料。',
            `如有要求，請聯絡${CONTACT['zh-Hant']}。我們會在 40 日內回覆。`,
            '如你對我們處理資料的方式不滿，請先告訴我們。你亦可向香港個人資料私隱專員公署投訴（www.pcpd.org.hk）。',
          ],
        },
        {
          heading: '11. 我們如何保障資料安全',
          paragraphs: ['加密連線（HTTPS）、透過 Firebase 登入、每部新裝置都要輸入電郵驗證碼、每次使用都會更換的登入憑證、讓用戶只能查看自己資料的存取檢查、限制重複嘗試，以及定期更新軟件。沒有系統是絕對安全的，因此請使用強度足夠的密碼。'],
        },
        {
          heading: '12. 如你身處英國或歐盟',
          paragraphs: [
            '英國及歐盟的資料保護法（UK GDPR／GDPR）亦可能適用於你。我們處理健康資料的法律依據是你的明確同意；帳戶及安全資料的依據，是提供你所要求的應用程式及保障其安全。',
            '你的資料會在香港處理；如你開啟 AI，亦會在中國內地處理。這些地方沒有充分性認定，我們依據你在註冊及 AI 同意畫面所作的明確同意進行這些轉移。',
            '你亦享有刪除、限制或反對處理，以及資料可攜的權利，並可向當地的資料保護機構投訴（英國為資訊專員辦公室 ICO，ico.org.uk）。',
          ],
        },
        {
          heading: '13. Cookie 與追蹤',
          paragraphs: [
            '我們不使用廣告或分析追蹤器。網頁版會把你的設定及登入狀態儲存在瀏覽器中，以便下次記住。',
            '提醒由你的手機排程，我們不會從伺服器發送提醒。',
          ],
        },
        {
          heading: '14. 政策的更改',
          paragraphs: ['如我們對本政策作出重要更改，會在更改生效前於應用程式內通知你。如 AI 同意文字有所更改，我們會再次徵求你的同意。'],
        },
      ],
    },
  },
};
