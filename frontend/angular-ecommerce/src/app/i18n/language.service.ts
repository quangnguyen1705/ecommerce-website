import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { DEFAULT_LANGUAGE, findLanguage, LANGUAGES, LanguageCode, LanguageOption } from './languages';
import { MessageParams, setActiveLanguage, translate, Translatable } from './translate';

/** Browser storage key for the shopper's language choice. */
export const LANGUAGE_STORAGE_KEY = 'fnstore.language';

/**
 * Holds the shopper's language. Changing it re-renders the page in place (no reload),
 * updates <html lang> and is remembered on this device.
 */
@Injectable({ providedIn: 'root' })
export class LanguageService {
  readonly languages = LANGUAGES;
  private readonly subject: BehaviorSubject<LanguageOption>;
  readonly language$;

  constructor() {
    const language = findLanguage(this.readSaved()) ?? findLanguage(DEFAULT_LANGUAGE)!;
    this.subject = new BehaviorSubject(language);
    this.language$ = this.subject.asObservable();
    this.apply(language);
  }

  get current(): LanguageOption { return this.subject.value; }

  use(code: LanguageCode | string): void {
    const language = findLanguage(code);
    if (!language || language.code === this.current.code) return;
    try { localStorage.setItem(LANGUAGE_STORAGE_KEY, language.code); } catch { /* private mode: keep it for this visit */ }
    this.apply(language);
    this.subject.next(language);
  }

  t(value: Translatable, params?: MessageParams): string { return translate(value, params); }

  private apply(language: LanguageOption): void {
    setActiveLanguage(language);
    if (typeof document !== 'undefined') document.documentElement.lang = language.locale;
  }

  private readSaved(): string | null {
    try { return localStorage.getItem(LANGUAGE_STORAGE_KEY); } catch { return null; }
  }
}
