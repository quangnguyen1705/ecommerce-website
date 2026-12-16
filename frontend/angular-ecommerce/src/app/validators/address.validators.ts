import { textRules, messagesFor } from './validation-errors';
import { AbstractControl } from '@angular/forms';
import { FormGroup, ValidatorFn, Validators } from '@angular/forms';
import { Country } from '../common/country';
import { State } from '../common/state';

export class AddressValidators {
  static errors(field: string, control: AbstractControl | null, code: string): string[] {
    const known = ['country', 'street', 'city', 'state', 'zipCode'];
    const postal = ['US', 'CA', 'DE', 'IN', 'BR'].includes(code) ? code : 'other';
    return messagesFor(control, known.includes(field) ? `field.${field}` : field,
      field === 'zipCode' ? {pattern: `validation.postal.${postal}`} : {});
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
