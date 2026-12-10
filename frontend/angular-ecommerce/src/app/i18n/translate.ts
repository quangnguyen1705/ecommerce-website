import { DEFAULT_LANGUAGE, findLanguage, LanguageOption } from './languages';
import { MESSAGES } from './messages';

/** Values for `{placeholders}`. A numeric `count` also picks the plural form. */
export type MessageParams = Record<string, string | number | null | undefined>;

/** A message key with its values, for text that is shown later or re-rendered. */
export interface Message { key: string; params?: MessageParams; }

/** A key, a key with values, or nothing (shown as an empty string). */
export type Translatable = string | Message | null | undefined;

let active: LanguageOption = findLanguage(DEFAULT_LANGUAGE)!;
const pluralRules = new Map<string, Intl.PluralRules>();

/**
 * Module-level active language. LanguageService owns it; plain functions such as
 * the form validators read it through translate(), so they need no injection.
 */
export function setActiveLanguage(language: LanguageOption): void { active = language; }
export function activeLanguage(): LanguageOption { return active; }

export function message(key: string, params?: MessageParams): Message { return { key, params }; }

function lookup(tree: unknown, key: string): string | undefined {
  let node: any = tree;
  for (const part of key.split('.')) {
    if (node === null || typeof node !== 'object' || !(part in node)) return undefined;
    node = node[part];
  }
  return typeof node === 'string' ? node : undefined;
}

function pluralKey(locale: string, key: string, count: number): string {
  let rules = pluralRules.get(locale);
  if (!rules) { rules = new Intl.PluralRules(locale); pluralRules.set(locale, rules); }
  return `${key}_${rules.select(count)}`;
}

function resolve(dictionary: unknown, locale: string, key: string, params?: MessageParams): string | undefined {
  const count = params?.['count'];
  if (typeof count === 'number') {
    return lookup(dictionary, pluralKey(locale, key, count)) ?? lookup(dictionary, `${key}_other`) ?? lookup(dictionary, key);
  }
  return lookup(dictionary, key);
}

/** True when the key exists in English (the source language). */
export function hasMessage(key: string): boolean {
  return resolve(MESSAGES.en, 'en-US', key, { count: 2 }) !== undefined;
}

/** Text for a key in the active language, falling back to English, then to the key. */
export function translate(value: Translatable, params?: MessageParams): string {
  if (value === null || value === undefined || value === '') return '';
  const key = typeof value === 'string' ? value : value.key;
  const values = typeof value === 'string' ? params : { ...value.params, ...params };
  const template = resolve(MESSAGES[active.code], active.locale, key, values)
    ?? resolve(MESSAGES.en, 'en-US', key, values)
    ?? key;
  return values ? template.replace(/\{(\w+)\}/g, (match, name) =>
    values[name] === undefined || values[name] === null ? match : String(values[name])) : template;
}
