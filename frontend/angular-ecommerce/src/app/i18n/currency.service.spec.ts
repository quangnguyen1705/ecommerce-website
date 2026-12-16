import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CurrencyService } from './currency.service';
import { LANGUAGE_STORAGE_KEY, LanguageService } from './language.service';

const RATES = { base: 'USD', updatedAt: '2026-12-10T00:00:00Z', rates: { USD: 1, VND: 25000, JPY: 150, KRW: 1400, CNY: 7.2 } };
/** Intl uses narrow no-break spaces in some locales; compare with plain spaces. */
const plain = (text: string) => text.replace(/[  ]/g, ' ');

describe('CurrencyService', () => {
  let http: HttpTestingController;
  let language: LanguageService;

  function create(rates: object | null = RATES): CurrencyService {
    const service = TestBed.inject(CurrencyService);
    const request = http.expectOne(r => r.url.endsWith('/exchange-rates'));
    rates ? request.flush(rates) : request.flush('down', { status: 503, statusText: 'Unavailable' });
    return service;
  }

  beforeEach(() => {
    localStorage.removeItem('fnstore.exchangeRates');
    localStorage.removeItem(LANGUAGE_STORAGE_KEY);
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule] });
    http = TestBed.inject(HttpTestingController);
    language = TestBed.inject(LanguageService);
  });

  afterEach(() => {
    language.use('en');
    localStorage.removeItem('fnstore.exchangeRates');
    localStorage.removeItem(LANGUAGE_STORAGE_KEY);
  });

  it('shows USD for English', () => {
    const service = create();
    expect(service.display).toEqual({ currency: 'USD', rate: 1 });
    expect(service.format(14.99)).toBe('$14.99');
  });

  it('converts to the currency of the chosen language', () => {
    const service = create();
    language.use('vi');
    expect(service.display).toEqual({ currency: 'VND', rate: 25000 });
    expect(plain(service.format(14.99))).toBe('374.750 ₫');
    language.use('ja');
    expect(service.format(14.99)).toBe('￥2,249');
    language.use('ko');
    expect(service.format(10)).toBe('₩14,000');
  });

  it('falls back to USD when the rate is unavailable', () => {
    const service = create(null);
    language.use('vi');
    expect(service.display.currency).toBe('USD');
    expect(service.fallingBackToUsd).toBeTrue();
    expect(service.format(14.99)).toContain('14,99');
  });

  it('shows a past order at the rate it was placed at, not today\'s', () => {
    const service = create();
    expect(service.format(10, { currency: 'VND', exchangeRate: 24000 })).toBe('₫240,000');
    language.use('vi');
    expect(plain(service.format(10, { currency: 'VND', exchangeRate: 24000 }))).toBe('240.000 ₫');
    // Orders from before v2.0 have no currency: they stay in USD.
    expect(plain(service.format(10, { currency: null, exchangeRate: null }))).toBe('10,00 US$');
  });

  it('converts typed amounts back to USD', () => {
    const service = create();
    language.use('vi');
    expect(service.toUsd(250000)).toBe(10);
    expect(service.symbol()).toBe('₫');
  });

  it('reuses rates cached today instead of asking again', () => {
    create();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [HttpClientTestingModule] });
    const again = TestBed.inject(CurrencyService);
    TestBed.inject(HttpTestingController).expectNone(r => r.url.endsWith('/exchange-rates'));
    expect(again.rates?.rates['VND']).toBe(25000);
  });
});
