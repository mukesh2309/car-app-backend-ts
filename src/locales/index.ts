// src/locales/index.ts
import i18next from 'i18next';
import Backend from 'i18next-fs-backend';
import path from 'path';

export const supportedLngs = ['en', 'hi', 'es', 'fr', 'ru', 'th'] as const;
export type SupportedLanguage = typeof supportedLngs[number];

let isInitialized = false;

export async function initI18n() {
  if (isInitialized) return;

  await i18next.use(Backend).init({
    lng: 'en',
    fallbackLng: 'en',
    preload: [...supportedLngs],
    ns: ['translation'],
    defaultNS: 'translation',
    backend: {
      loadPath: path.join(process.cwd(), 'src/locales/{{lng}}/{{ns}}.json'),
    },
    interpolation: {
      escapeValue: false,
    },
  });

  isInitialized = true;
}

// Initialize immediately
initI18n().catch(console.error);

// Export the t function with proper typing
export const t = (key: string, options: { lng?: string } = {}) => 
  i18next.t(key, { ...options, lng: options.lng || 'en' });

export const changeLanguage = (lng: string) => i18next.changeLanguage(lng);

// Default export
export default {
  t,
  changeLanguage,
  initI18n,
  i18next,
};