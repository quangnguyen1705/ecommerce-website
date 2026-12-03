import { AbstractControl } from '@angular/forms';
import { FormGroup, ValidatorFn } from '@angular/forms';
import { Country } from '../common/country';
import { State } from '../common/state';
import { AddressValidators } from './address.validators';

export class BillingValidators {
  static errors(field: string, control: AbstractControl | null, code: string): string[] {
    return AddressValidators.errors(field, control, code);
  }
  static billingRules(): Record<string, ValidatorFn[]> {
    // Shared address rules; add billing-only rules here.
    return { ...AddressValidators.addressRules() };
  }

  static addressReady(address: FormGroup, countries: readonly Country[],
      states: readonly State[], loading: boolean, error: boolean): boolean {
    return AddressValidators.addressReady(address, countries, states, loading, error);
  }
}
