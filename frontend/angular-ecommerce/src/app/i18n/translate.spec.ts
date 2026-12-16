import { findLanguage, LANGUAGES } from './languages';
import { MESSAGES } from './messages';
import { activeLanguage, hasMessage, message, setActiveLanguage, translate } from './translate';

/** Every leaf key of a message tree, as dotted paths. */
function keysOf(tree: object, prefix = ''): string[] {
  return Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'string' ? [prefix + key] : keysOf(value, `${prefix}${key}.`));
}

describe('translate', () => {
  afterEach(() => setActiveLanguage(findLanguage('en')!));

  it('uses English by default', () => {
    expect(activeLanguage().code).toBe('en');
    expect(translate('common.home')).toBe('Home');
  });

  it('fills in placeholders', () => {
    expect(translate('catalog.showing', { start: 1, end: 12, total: 40 })).toBe('Showing 1 to 12 of 40');
    expect(translate(message('cart.removed', { name: 'Mug' }))).toBe('Removed Mug.');
  });

  it('picks the English plural form from count', () => {
    expect(translate('home.productCount', { count: 1 })).toBe('1 product');
    expect(translate('home.productCount', { count: 5 })).toBe('5 products');
  });

  it('switches language', () => {
    setActiveLanguage(findLanguage('vi')!);
    expect(translate('common.home')).toBe('Trang chủ');
    setActiveLanguage(findLanguage('ja')!);
    expect(translate('home.productCount', { count: 1 })).toBe('1 点');
  });

  it('shows plain text and unknown keys as they are, and nothing for empty values', () => {
    expect(translate('Product name')).toBe('Product name');
    expect(translate('common.noSuchKey')).toBe('common.noSuchKey');
    expect(translate('')).toBe('');
    expect(translate(null)).toBe('');
    expect(hasMessage('categories.books')).toBeTrue();
    expect(hasMessage('categories.toys')).toBeFalse();
  });

  it('has a message file with the same keys and no empty text for every language', () => {
    const english = keysOf(MESSAGES.en).sort();
    for (const language of LANGUAGES) {
      const tree = MESSAGES[language.code];
      expect(keysOf(tree).sort()).withContext(language.code).toEqual(english);
      const empty = keysOf(tree).filter(key => !String(key.split('.').reduce((n: any, k) => n[k], tree)).trim());
      expect(empty).withContext(language.code).toEqual([]);
    }
  });

  it('keeps every placeholder of the English text in each translation', () => {
    const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort().join();
    const read = (tree: object, key: string) => key.split('.').reduce((n: any, k) => n[k], tree) as string;
    for (const language of LANGUAGES) {
      for (const key of keysOf(MESSAGES.en)) {
        expect(placeholders(read(MESSAGES[language.code], key))).withContext(`${language.code} ${key}`)
          .toBe(placeholders(read(MESSAGES.en, key)));
      }
    }
  });
});
