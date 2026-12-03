import { textRules, messagesFor } from './validation-errors';
import { AbstractControl } from '@angular/forms';
import { FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { Country } from '../common/country';
import { State } from '../common/state';

export class AddressValidators {
  static errors(field: string, control: AbstractControl | null, code: string): string[] {
    const labels: Record<string,string> = {country:'Country', street:'Street address', city:'City', state:'State / province', zipCode:'ZIP / postal code'};
    const postal: Record<string,string> = {US:'Enter a 5-digit ZIP code or ZIP+4 (e.g., 95121 or 95121-1234).', CA:'Enter a Canadian postal code (e.g., K1A 0B1).', DE:'Enter a 5-digit German postal code.', IN:'Enter a 6-digit Indian PIN code starting with 1–9.', BR:'Enter a Brazilian CEP (e.g., 12345-678).'};
    return messagesFor(control, labels[field] || field, field === 'zipCode' ? {pattern: postal[code] || 'Enter a valid postal code.'} : {});
  }
  static addressRules(): Record<string, ValidatorFn[]> {
    return {
      country: [Validators.required],
      street: textRules(1, 200),
      city: textRules(1, 100),
      state: [Validators.required],
      zipCode: this.postalRules('')
    };
  }

  static postalRules(countryCode: string): ValidatorFn[] {
    const patterns: Record<string, RegExp> = {US: /^\d{5}(-\d{4})?$/, CA: /^[A-Za-z]\d[A-Za-z] ?\d[A-Za-z]\d$/, DE: /^\d{5}$/, IN: /^[1-9]\d{5}$/, BR: /^\d{5}-?\d{3}$/};
    return patterns[countryCode] ? [Validators.required, Validators.pattern(patterns[countryCode])] : textRules(1,20);
  }

  static addressReady(address: FormGroup, countries: readonly Country[], states: readonly State[], loading: boolean, error: boolean): boolean {
    return !loading && !error && address.valid &&
      countries.some(country => country.code === address.value.country) &&
      states.some(state => state.name === address.value.state);
  }
}
