import { Pipe, PipeTransform } from '@angular/core';
import { CurrencyRate, CurrencyService, StoredCurrency } from './currency.service';
import { hasMessage, MessageParams, translate, Translatable, activeLanguage } from './translate';

/**
 * `{{ 'cart.title' | t }}`, `{{ 'cart.removed' | t:{ name: item.name } }}` or `{{ message | t }}`.
 * Impure so text follows a language switch; a lookup is a few property reads.
 */
@Pipe({ name: 't', pure: false })
export class TranslatePipe implements PipeTransform {
  transform(value: Translatable, params?: MessageParams): string { return translate(value, params); }
}

/** `{{ usdPrice | money }}` in the shopper's currency, or `| money:order` at an order's stored rate. */
@Pipe({ name: 'money', pure: false })
export class MoneyPipe implements PipeTransform {
  constructor(private currency: CurrencyService) {}
  transform(usd: number | null | undefined, stored?: StoredCurrency | CurrencyRate | null): string {
    return this.currency.format(usd, stored);
  }
}

const dateFormats: Record<string, Intl.DateTimeFormatOptions> = {
  mediumDate: { year: 'numeric', month: 'short', day: 'numeric' },
  medium: { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }
};

/** `{{ date | localDate:'mediumDate' }}` in the active language's locale. */
@Pipe({ name: 'localDate', pure: false })
export class LocalDatePipe implements PipeTransform {
  transform(value: string | number | Date | null | undefined, format: 'mediumDate' | 'medium' = 'mediumDate'): string {
    if (value === null || value === undefined || value === '') return '';
    const date = value instanceof Date ? value : new Date(value);
    return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat(activeLanguage().locale, dateFormats[format]).format(date);
  }
}

/** Category names come from the database in English; known ones are translated. */
export function categoryKey(name: string | null | undefined): string {
  return 'categories.' + (name ?? '').toLowerCase().replace(/[^a-z]/g, '');
}

/** `{{ category.categoryName | categoryName }}`. Unknown names are shown as stored. */
@Pipe({ name: 'categoryName', pure: false })
export class CategoryNamePipe implements PipeTransform {
  transform(name: string | null | undefined): string {
    if (!name) return '';
    const key = categoryKey(name);
    return hasMessage(key) ? translate(key) : name;
  }
}

export const I18N_PIPES = [TranslatePipe, MoneyPipe, LocalDatePipe, CategoryNamePipe];
