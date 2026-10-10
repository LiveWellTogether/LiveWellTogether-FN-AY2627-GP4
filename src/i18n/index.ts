import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { readJson, writeJson } from '@/lib/storage';

import { en } from './locales/en';
import { zhHant } from './locales/zh-Hant';

export type LanguageCode = 'en' | 'zh-Hant';

const LANGUAGE_KEY = 'lw.language';

/** Product decision: the app starts in English. The user's own choice (saved) wins afterwards. */
const DEFAULT_LANGUAGE: LanguageCode = 'en';

const i18n = createInstance();

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    'zh-Hant': { translation: zhHant },
  },
  lng: DEFAULT_LANGUAGE,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

/** Apply the language the user chose last time, if any. Call once when the app starts. */
export async function loadSavedLanguage(): Promise<void> {
  const saved = await readJson<LanguageCode>(LANGUAGE_KEY);
  if (saved && saved !== i18n.language) {
    await i18n.changeLanguage(saved);
  }
}

export async function setLanguage(code: LanguageCode): Promise<void> {
  await i18n.changeLanguage(code);
  await writeJson(LANGUAGE_KEY, code);
}

export default i18n;
