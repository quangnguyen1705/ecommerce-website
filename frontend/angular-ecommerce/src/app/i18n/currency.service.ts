import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject } from 'rxjs';
import { API_BASE_URL } from '../config/api-config';
import { BASE_CURRENCY } from './languages';
import { activeLanguage } from './translate';
import { LanguageService } from './language.service';

/** Rates against USD, as served by GET /api/exchange-rates. */
export interface ExchangeRates {
  base: string;
  /** When the backend last fetched the rates (ISO 8601). */
  updatedAt: string | null;
  rates: Record<string, number>;
}

/** A currency and the USD rate an amount is shown at. */
export interface CurrencyRate { currency: string; rate: number; }

/** A stored amount's currency, as kept on an order (missing means USD). */
export interface StoredCurrency { currency?: string | null; exchangeRate?: number | null; }

const CACHE_KEY = 'fnstore.exchangeRates';
/** Rates change once a day; re-fetch after this long. */
const MAX_AGE_MS = 6 * 60 * 60 * 1000;

/**
 * Shows USD prices in the currency of the shopper's language.
 * Rates come from the backend (refreshed daily there) and are cached in the browser.
 * Without a rate for that currency, prices stay in USD.
 */
@Injectable({ providedIn: 'root' })
export class CurrencyService {
  private readonly ratesSubject = new BehaviorSubject<ExchangeRates | null>(null);
  readonly rates$ = this.ratesSubject.asObservable();
  private formatters = new Map<string, Intl.NumberFormat>();
  private loading = false;

  constructor(private http: HttpClient, private language: LanguageService) {
    const cached = this.readCache();
    if (cached) this.ratesSubject.next(cached.rates);
    if (!cached || Date.now() - cached.fetchedAt > MAX_AGE_MS) this.refresh();
  }

  get rates(): ExchangeRates | null { return this.ratesSubject.value; }

  /** The currency the active language wants, or USD when its rate is unknown. */
  get display(): CurrencyRate {
    const wanted = this.language.current.currency;
    const rate = wanted === BASE_CURRENCY ? 1 : this.rates?.rates[wanted];
    return rate && Number.isFinite(rate) && rate > 0 ? { currency: wanted, rate } : { currency: BASE_CURRENCY, rate: 1 };
  }

  /** True when the language wants another currency but no rate is available. */
  get fallingBackToUsd(): boolean {
    return this.language.current.currency !== BASE_CURRENCY && this.display.currency === BASE_CURRENCY;
  }

  /** Convert a USD amount into the display currency (unrounded). */
  fromUsd(usd: number, target: CurrencyRate = this.display): number { return usd * target.rate; }

  /** Convert an amount typed in the display currency back to USD, to 2 decimals. */
  toUsd(amount: number, source: CurrencyRate = this.display): number {
    return Math.round((amount / source.rate) * 100) / 100;
  }

  /** Format a USD amount in the display currency, or at a stored order rate. */
  format(usd: number | null | undefined, stored?: StoredCurrency | CurrencyRate | null): string {
    if (usd === null || usd === undefined || !Number.isFinite(Number(usd))) return '';
    const target = stored ? this.resolve(stored) : this.display;
    return this.formatter(target.currency).format(Number(usd) * target.rate);
  }

  /** The symbol used for the display currency, e.g. "$", "₫", "¥". */
  symbol(currency = this.display.currency): string {
    return this.formatter(currency).formatToParts(0).find(part => part.type === 'currency')?.value ?? currency;
  }

  /** Format a rate such as "26,345 ₫" for "1 USD = ...". */
  rateLabel(target: CurrencyRate = this.display): string { return this.formatter(target.currency).format(target.rate); }

  refresh(): void {
    if (this.loading) return;
    this.loading = true;
    this.http.get<ExchangeRates>(`${API_BASE_URL}/exchange-rates`).subscribe({
      next: rates => {
        this.loading = false;
        if (!rates || typeof rates.rates !== 'object') return;
        this.ratesSubject.next(rates);
        try { localStorage.setItem(CACHE_KEY, JSON.stringify({ fetchedAt: Date.now(), rates })); } catch { /* cache is optional */ }
      },
      // Keep any cached rates; with none, prices stay in USD.
      error: () => this.loading = false
    });
  }

  private resolve(stored: StoredCurrency | CurrencyRate): CurrencyRate {
    if ('rate' in stored) return stored;
    const rate = Number(stored.exchangeRate);
    return stored.currency && rate > 0 && Number.isFinite(rate)
      ? { currency: stored.currency, rate } : { currency: BASE_CURRENCY, rate: 1 };
  }

  private formatter(currency: string): Intl.NumberFormat {
    const locale = activeLanguage().locale;
    const key = `${locale}|${currency}`;
    let formatter = this.formatters.get(key);
    if (!formatter) {
      formatter = new Intl.NumberFormat(locale, { style: 'currency', currency });
      this.formatters.set(key, formatter);
    }
    return formatter;
  }

  private readCache(): { fetchedAt: number; rates: ExchangeRates } | null {
    try {
      const value = JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null');
      return value && typeof value.fetchedAt === 'number' && value.rates && typeof value.rates.rates === 'object' ? value : null;
    } catch { return null; }
  }
}
