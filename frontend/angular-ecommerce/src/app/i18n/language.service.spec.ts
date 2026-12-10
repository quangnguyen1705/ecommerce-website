import { LANGUAGE_STORAGE_KEY, LanguageService } from './language.service';
import { activeLanguage } from './translate';

describe('LanguageService', () => {
  beforeEach(() => localStorage.removeItem(LANGUAGE_STORAGE_KEY));
  afterEach(() => { new LanguageService().use('en'); localStorage.removeItem(LANGUAGE_STORAGE_KEY); });

  it('starts in English with USD', () => {
    const service = new LanguageService();
    expect(service.current.code).toBe('en');
    expect(service.current.currency).toBe('USD');
    expect(document.documentElement.lang).toBe('en-US');
  });

  it('offers English, Vietnamese, Chinese, Japanese and Korean', () => {
    expect(new LanguageService().languages.map(l => `${l.code}:${l.currency}`))
      .toEqual(['en:USD', 'vi:VND', 'zh:CNY', 'ja:JPY', 'ko:KRW']);
  });

  it('switches, remembers the choice and updates <html lang>', () => {
    const service = new LanguageService();
    const seen: string[] = [];
    service.language$.subscribe(l => seen.push(l.code));
    service.use('ko');
    expect(service.current.code).toBe('ko');
    expect(activeLanguage().code).toBe('ko');
    expect(document.documentElement.lang).toBe('ko-KR');
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('ko');
    expect(seen).toEqual(['en', 'ko']);
    expect(new LanguageService().current.code).toBe('ko');
  });

  it('ignores unknown languages, including a bad saved value', () => {
    const service = new LanguageService();
    service.use('xx');
    expect(service.current.code).toBe('en');
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'klingon');
    expect(new LanguageService().current.code).toBe('en');
  });
});
