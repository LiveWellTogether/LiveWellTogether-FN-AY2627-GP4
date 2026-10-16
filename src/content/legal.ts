import type { LanguageCode } from '@/i18n';

export type LegalSection = { heading: string; paragraphs: string[] };
export type LegalDocument = {
  title: string;
  sections: LegalSection[];
};
export type LegalKind = 'terms' | 'privacy';

/**
 * DRAFT legal text for a university project. It has not been reviewed by a lawyer.
 * Have the team review it, and add the contact email, before any public release.
 * The English version is the main version; the Chinese version is a translation.
 */
export const LEGAL: Record<LanguageCode, Record<LegalKind, LegalDocument>> = {
  en: {
    terms: {
      title: 'Terms of Use',
      sections: [
        {
          heading: '1. About LiveWellTogether',
          paragraphs: [
            'LiveWellTogether is a free app that helps people build small, lasting healthy habits through daily goals, budget-friendly recipes, gentle exercises and shared challenges.',
            'It is currently a student project created by Group 4 as part of a university module. By creating an account you agree to these terms.',
          ],
        },
        {
          heading: '2. Not medical advice',
          paragraphs: [
            'The app gives general healthy-living ideas only. It does not diagnose, treat or prevent any condition and it does not replace advice from a doctor, dietitian or other health professional.',
            'Speak to your GP before you change your diet or start new exercise, especially if you have a health condition, are pregnant, or take medicine. Stop exercising and get help if you feel pain, dizzy or short of breath.',
            'If you have a food allergy, always check the ingredient labels yourself. Recipe suitability tags are a guide, not a guarantee.',
          ],
        },
        {
          heading: '3. Your account',
          paragraphs: [
            'Give us accurate information and keep your password private. Choose a strong password that you do not use anywhere else.',
            'You are responsible for what happens under your account. Tell us as soon as you think someone else has used it.',
          ],
        },
        {
          heading: '4. Age rules',
          paragraphs: [
            'You must be at least 13 to use the app. If you are under 16, your account must be linked to a parent or guardian who agrees to these terms for you. This feature is coming soon, so under-16 accounts may be limited until then.',
          ],
        },
        {
          heading: '5. Acceptable use',
          paragraphs: [
            'Do not misuse the app. For example, do not try to break into other accounts, overload or attack our systems, copy the app, or use it for anything unlawful.',
            'Family and friend features only allow points and preset messages. Do not try to use them to harass or contact people who do not want contact.',
          ],
        },
        {
          heading: '6. Recipes, prices and exercise content',
          paragraphs: [
            'Recipe costs, nutrition information and exercise instructions are examples and estimates. Real prices change from shop to shop and from week to week. Carbon labels are estimates.',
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
            'We are responsible for losses that are a foreseeable result of us not taking reasonable care. We do not exclude responsibility for death or personal injury caused by our negligence, for fraud, or for anything else the law does not allow us to exclude.',
            'Because the app is free and gives general information only, we are not responsible for decisions you make about your health based on it, to the extent the law allows.',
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
            'These terms are governed by the law of England and Wales. Questions: the Group 4 project team (a contact email will be added before any public release).',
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
            'LiveWellTogether is a student project created by Group 4 as part of a university module. We are the controller of the personal information described here under UK data protection law (UK GDPR and the Data Protection Act 2018).',
            'Contact: the Group 4 project team (a contact email will be added before any public release).',
          ],
        },
        {
          heading: '2. Information we collect',
          paragraphs: [
            'Account: your email address and your password. The password is stored only in a protected (hashed) form, never as plain text.',
            'Profile: your age group, your sex (optional), whether you smoke, your goals, diet needs, food budget, exercise preference, and your height and weight (optional, adults only).',
            'Your activity: the meals, drinks and exercises you log, and which daily goals you complete.',
            'Settings: your language, text size, contrast, colour-blind and simple mode choices.',
            'Reminders and family: the reminder times you choose and, if you use a family group, the group name, your points (only if you choose to share them) and the preset messages you send.',
            'Technical information: basic security logs, such as the time of a login attempt.',
            'We do not ask for your name, address, phone number, exact location or photos.',
          ],
        },
        {
          heading: '3. Health-related information and your consent',
          paragraphs: [
            'Some of the information above is about your health or can reveal it, for example your smoking status, body measurements, exercise preference, and diet needs such as allergies or halal. The law calls this special category data.',
            'We only use it with your explicit consent, which we ask for when you create your account. You can withdraw your consent at any time by deleting your account. Withdrawing consent does not affect what we did before.',
            'The optional fields are optional. You can leave them empty and still use the app.',
          ],
        },
        {
          heading: '4. How we use your information',
          paragraphs: [
            'To create your account and keep it secure.',
            'To suggest daily goals, recipes and exercises that suit you, and to show your progress.',
            'To let you export or delete your data.',
            'We do not use your information for advertising, we do not sell it, and we do not make automated decisions that have legal or similarly significant effects on you.',
          ],
        },
        {
          heading: '4a. Our legal reasons',
          paragraphs: [
            'Health-related information: your explicit consent. Account and security information: to provide the app you asked for, and our legitimate interest in keeping it secure.',
          ],
        },
        {
          heading: '5. Who we share it with',
          paragraphs: [
            'We share information only with the service providers that host the app and its database, and only so they can run the service for us under a contract.',
            'We do not send your personal information to the public food and nutrition databases we use to build recipes.',
            'If family challenges are added, other members will only see your points and preset encouragement messages, not your food or health information, unless you choose to share more.',
            'We may share information if the law requires it.',
          ],
        },
        {
          heading: '6. Children and young people',
          paragraphs: [
            'The app is for people aged 13 and over. Accounts for under 16s are linked to a parent or guardian, and we follow the ICO Children\'s Code. Young people do not get public profiles or free-text chat. Body measurements are not asked for under 18s.',
          ],
        },
        {
          heading: '7. How long we keep it',
          paragraphs: [
            'We keep your information while your account is open. When you delete your account we delete your personal information straight away, except for secure backups, which are overwritten within 30 days (planned).',
          ],
        },
        {
          heading: '8. Your rights',
          paragraphs: [
            'You can ask to see your information, correct it, delete it, restrict or object to how we use it, and receive a copy in a common format. You can export your data in Settings > Export my data and delete it in Settings > Delete my account.',
            'You can withdraw your consent at any time.',
            'If you are unhappy with how we handle your information, please tell us first. You also have the right to complain to the Information Commissioner\'s Office (ICO) at ico.org.uk or on 0303 123 1113.',
          ],
        },
        {
          heading: '9. How we keep it safe',
          paragraphs: [
            'We use encrypted connections (HTTPS), hashed passwords, access checks so people can only see their own data, limits on repeated login attempts, secure storage for sign-in tokens, and regular updates of the software we use. No system is completely secure, so please use a strong password.',
          ],
        },
        {
          heading: '10. Where your information is processed',
          paragraphs: [
            'Our hosting provider may process information in the UK, the European Economic Area or other countries. Where information leaves the UK we will use a lawful safeguard. The hosting provider has not been chosen yet; we will confirm these details before any public release.',
          ],
        },
        {
          heading: '11. Cookies and tracking',
          paragraphs: [
            'We do not use advertising trackers. The web version stores your settings (such as language and text size) in your browser so they are remembered next time.',
            'Reminders are scheduled on your phone. We do not send reminders from a server.',
            '"Remember my email" stores only your email address on your device. "Keep me signed in" keeps you signed in on this device for 30 days. You can turn both off at any time by logging out.',
          ],
        },
        {
          heading: '12. Changes to this policy',
          paragraphs: [
            'If we change this policy in a way that matters, we will tell you in the app before the change starts.',
          ],
        },
        {
          heading: '13. Contact us',
          paragraphs: ['Questions or requests: the Group 4 project team (a contact email will be added before any public release).'],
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
            'LiveWellTogether 是一個免費應用程式,透過每日目標、經濟實惠的食譜、溫和的運動和共同挑戰,協助人們建立細小而持久的健康習慣。',
            '目前它是第 4 組為大學科目而製作的學生專題。建立帳戶即表示你同意本條款。',
          ],
        },
        {
          heading: '2. 並非醫療建議',
          paragraphs: [
            '本應用程式只提供一般的健康生活建議,不會診斷、治療或預防任何疾病,亦不能取代醫生、營養師或其他健康專業人員的意見。',
            '在改變飲食或開始新運動之前,請先諮詢你的家庭醫生,特別是你有健康狀況、懷孕或正在服藥。如感到疼痛、頭暈或氣促,請停止運動並尋求協助。',
            '如你有食物敏感,請務必自行檢查材料標籤。食譜的適合標籤只是參考,並非保證。',
          ],
        },
        {
          heading: '3. 你的帳戶',
          paragraphs: [
            '請提供準確的資料並妥善保管密碼。請使用一個強度足夠、而且沒有在其他地方使用過的密碼。',
            '你須為帳戶內發生的事情負責。如懷疑有人使用了你的帳戶,請盡快通知我們。',
          ],
        },
        {
          heading: '4. 年齡規定',
          paragraphs: [
            '你必須年滿 13 歲才可使用本應用程式。如你未滿 16 歲,帳戶必須連結到家長或監護人,並由其代你同意本條款。此功能即將推出,在此之前 16 歲以下帳戶的功能可能受到限制。',
          ],
        },
        {
          heading: '5. 可接受的使用方式',
          paragraphs: [
            '請勿濫用本應用程式。例如不可嘗試入侵他人帳戶、癱瘓或攻擊我們的系統、複製本應用程式,或作任何非法用途。',
            '家人與朋友功能只容許分數和預設鼓勵訊息。請勿用於騷擾或聯絡不想被聯絡的人。',
          ],
        },
        {
          heading: '6. 食譜、價錢與運動內容',
          paragraphs: ['食譜成本、營養資料和運動指示都只是示例和估算。實際價錢會因店舖和時間而不同。碳足跡標籤亦是估算。'],
        },
        {
          heading: '7. 服務供應與更改',
          paragraphs: ['這是一個學生專題。我們會盡力令應用程式正常運作,但不能保證它一直可用或沒有錯誤。我們可能隨時更改或停止某些功能。'],
        },
        {
          heading: '8. 我們的責任',
          paragraphs: [
            '如因我們沒有盡合理的謹慎而造成可合理預見的損失,我們須負責。對於因我們疏忽而導致的死亡或人身傷害、欺詐,以及法律不容許排除的責任,我們不會排除。',
            '由於本應用程式免費,並只提供一般資訊,在法律容許的範圍內,我們不對你根據它而作出的健康決定負責。',
          ],
        },
        {
          heading: '9. 終止帳戶',
          paragraphs: [
            '你可以隨時在「設定」>「刪除我的帳戶」刪除帳戶,資料會按私隱政策所述被移除。',
            '如帳戶違反本條款,我們可暫停該帳戶。',
          ],
        },
        {
          heading: '10. 條款的更改',
          paragraphs: ['如我們對本條款作出重要更改,會在更改生效前於應用程式內通知你。你在通知後繼續使用,即表示接受新條款。'],
        },
        {
          heading: '11. 適用法律與聯絡',
          paragraphs: ['本條款受英格蘭及威爾斯法律管轄。查詢:Group 4 專題團隊(公開推出前會補上聯絡電郵)。'],
        },
      ],
    },
    privacy: {
      title: '私隱政策',
      sections: [
        {
          heading: '1. 我們是誰',
          paragraphs: [
            'LiveWellTogether 是第 4 組為大學科目而製作的學生專題。根據英國資料保護法例(UK GDPR 及《2018 年資料保護法》),我們是本政策所述個人資料的控制者。',
            '聯絡方式:Group 4 專題團隊(公開推出前會補上聯絡電郵)。',
          ],
        },
        {
          heading: '2. 我們收集的資料',
          paragraphs: [
            '帳戶:你的電郵地址和密碼。密碼只會以受保護(雜湊)的形式儲存,絕不會以明文儲存。',
            '個人檔案:你的年齡組別、性別(選填)、是否吸煙、目標、飲食需要、飲食預算、運動偏好,以及身高和體重(選填,只限成年人)。',
            '你的活動:你記錄的飲食和運動,以及你完成了哪些每日目標。',
            '設定:你選擇的語言、字體大小、對比度、色弱友善和簡易模式。',
            '提醒與家人:你選擇的提醒時間;如你使用家人群組,還包括群組名稱、你的積分(只限你選擇分享時)和你送出的預設訊息。',
            '技術資料:基本的安全記錄,例如登入嘗試的時間。',
            '我們不會要求你提供姓名、地址、電話號碼、確切位置或相片。',
          ],
        },
        {
          heading: '3. 健康相關資料與你的同意',
          paragraphs: [
            '以上部分資料與你的健康有關,或可能反映你的健康狀況,例如吸煙狀況、身體量度、運動偏好,以及過敏或清真等飲食需要。法律稱之為特殊類別資料。',
            '我們只會在取得你明確同意後使用這些資料,並在你建立帳戶時徵求同意。你可隨時透過刪除帳戶撤回同意。撤回同意不影響之前已進行的處理。',
            '選填的欄位可以留空,你仍然可以使用本應用程式。',
          ],
        },
        {
          heading: '4. 我們如何使用你的資料',
          paragraphs: [
            '建立你的帳戶並保障其安全。',
            '建議適合你的每日目標、食譜和運動,並顯示你的進度。',
            '讓你匯出或刪除自己的資料。',
            '我們不會把你的資料用於廣告,不會出售,亦不會作出對你有法律影響或類似重大影響的自動化決定。',
          ],
        },
        {
          heading: '4a. 我們的法律依據',
          paragraphs: ['健康相關資料:你的明確同意。帳戶與安全資料:為提供你所要求的應用程式,以及我們保障其安全的合法權益。'],
        },
        {
          heading: '5. 我們與誰分享',
          paragraphs: [
            '我們只會與託管本應用程式及其資料庫的服務供應商分享資料,而且僅限他們按合約為我們運作服務。',
            '我們不會把你的個人資料傳送給用來建立食譜的公共食物與營養資料庫。',
            '如日後加入家人挑戰,其他成員只會看到你的分數和預設鼓勵訊息,除非你選擇分享更多,否則不會看到你的飲食或健康資料。',
            '如法律要求,我們可能會披露資料。',
          ],
        },
        {
          heading: '6. 兒童與青少年',
          paragraphs: [
            '本應用程式供 13 歲或以上人士使用。16 歲以下的帳戶會連結到家長或監護人,我們亦遵循英國資訊專員辦公室(ICO)的《兒童守則》。青少年不設公開檔案,亦沒有自由輸入文字的聊天功能。我們不會向 18 歲以下人士詢問身體量度。',
          ],
        },
        {
          heading: '7. 保存期限',
          paragraphs: ['帳戶開啟期間,我們會保存你的資料。你刪除帳戶時,我們會立即刪除你的個人資料,安全備份除外,備份會在 30 日(計劃) 內被覆蓋。'],
        },
        {
          heading: '8. 你的權利',
          paragraphs: [
            '你可以要求查閱、更正、刪除你的資料,限制或反對我們使用資料,以及取得通用格式的副本。你可在「設定」>「匯出我的資料」匯出資料,並在「設定」>「刪除我的帳戶」刪除資料。',
            '你可隨時撤回同意。',
            '如你對我們處理資料的方式不滿,請先告訴我們。你亦有權向英國資訊專員辦公室(ICO)投訴,網址 ico.org.uk,電話 0303 123 1113。',
          ],
        },
        {
          heading: '9. 我們如何保障資料安全',
          paragraphs: ['我們使用加密連線(HTTPS)、雜湊密碼、讓用戶只能查看自己資料的存取檢查、限制重複登入嘗試、安全儲存登入憑證,並定期更新所使用的軟件。沒有系統是絕對安全的,因此請使用強度足夠的密碼。'],
        },
        {
          heading: '10. 資料處理地點',
          paragraphs: ['我們的託管供應商可能在英國、歐洲經濟區或其他國家處理資料。如資料離開英國,我們會採用合法的保障措施。託管供應商尚未選定,公開推出前會確認有關細節。'],
        },
        {
          heading: '11. Cookie 與追蹤',
          paragraphs: [
            '我們不使用廣告追蹤器。網頁版會把你的設定(例如語言和字體大小)儲存在瀏覽器中,以便下次記住。',
            '提醒由你的手機排程,我們不會從伺服器發送提醒。',
            '「記住我的電郵」只會把電郵地址儲存在你的裝置上。「保持登入」會令你在此裝置上保持登入 30 日。你可隨時登出以關閉兩者。',
          ],
        },
        {
          heading: '12. 政策的更改',
          paragraphs: ['如我們對本政策作出重要更改,會在更改生效前於應用程式內通知你。'],
        },
        {
          heading: '13. 聯絡我們',
          paragraphs: ['查詢或要求:Group 4 專題團隊(公開推出前會補上聯絡電郵)。'],
        },
      ],
    },
  },
};
