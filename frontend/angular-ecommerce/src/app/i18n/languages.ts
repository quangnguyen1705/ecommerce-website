/** One UI language and the currency its shoppers see prices in. */
export interface LanguageOption {
  /** Short code, saved in the browser and used for the message files. */
  code: LanguageCode;
  /** The language's own name, shown in the switcher. */
  name: string;
  /** BCP 47 locale for numbers, dates and plural rules. */
  locale: string;
  /** ISO 4217 currency shown for this language (prices are stored in USD). */
  currency: string;
  /** Language sent to the Auth0 sign-in page (ui_locales). */
  authLocale: string;
}

export type LanguageCode = 'en' | 'vi' | 'zh' | 'ja' | 'ko';

/** Supported languages. To add one: add it here and add a file in ./messages. */
export const LANGUAGES: readonly LanguageOption[] = [
  { code: 'en', name: 'English', locale: 'en-US', currency: 'USD', authLocale: 'en' },
  { code: 'vi', name: 'Tiếng Việt', locale: 'vi-VN', currency: 'VND', authLocale: 'vi' },
  { code: 'zh', name: '简体中文', locale: 'zh-CN', currency: 'CNY', authLocale: 'zh-CN' },
  { code: 'ja', name: '日本語', locale: 'ja-JP', currency: 'JPY', authLocale: 'ja' },
  { code: 'ko', name: '한국어', locale: 'ko-KR', currency: 'KRW', authLocale: 'ko' }
];

/** English and USD unless the shopper picks something else. */
export const DEFAULT_LANGUAGE: LanguageCode = 'en';

/** Prices in the catalog, cart and orders are stored in this currency. */
export const BASE_CURRENCY = 'USD';

export function findLanguage(code: string | null | undefined): LanguageOption | undefined {
  return LANGUAGES.find(language => language.code === code);
}
