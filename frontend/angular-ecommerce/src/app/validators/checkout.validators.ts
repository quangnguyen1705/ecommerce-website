import { AbstractControl, FormGroup, ValidatorFn } from '@angular/forms';
import { Country } from '../common/country';
import { State } from '../common/state';
import { CustomerValidators } from './customer.validators';
import { AddressValidators } from './address.validators';
import { BillingValidators } from './billing.validators';
import { PaymentValidators } from './payment.validators';

// Facade: preserve the existing CheckoutComponent API.
export class CheckoutValidators {
  static errors(group: string, form: FormGroup, field: string): string[] {
    const control = form.get(field);
    switch (group) {
      case 'customer': return CustomerValidators.errors(field, control);
      case 'shippingAddress': return AddressValidators.errors(field, control, form.get('country')?.value);
      case 'billingAddress': return BillingValidators.errors(field, control, form.get('country')?.value);
      case 'creditCard': return PaymentValidators.errors(field, form);
      default: return [];
    }
  }
  static customerRules() { return CustomerValidators.customerRules(); }
  static addressRules() { return AddressValidators.addressRules(); }
  static billingRules() { return BillingValidators.billingRules(); }
  static paymentRules() { return PaymentValidators.paymentRules(); }
  static postalRules(code: string) { return AddressValidators.postalRules(code); }
  static selectedTestCard(type: string) { return PaymentValidators.selectedTestCard(type); }
  static selectedTestCvv(type: string) { return PaymentValidators.selectedTestCvv(type); }
  static paymentError(payment: AbstractControl) { return PaymentValidators.paymentError(payment); }
  static isExpirationValid(payment: AbstractControl, now = new Date()) {
    return PaymentValidators.isExpirationValid(payment, now);
  }
  static addressReady(address: FormGroup, countries: readonly Country[], states: readonly State[],
      loading: boolean, error: boolean, billing = false): boolean {
    return (billing ? BillingValidators : AddressValidators).addressReady(address, countries, states, loading, error);
  }

  static controls(rules: Record<string, ValidatorFn[]>): Record<string, [string, ValidatorFn[]]> {
    const controls: Record<string, [string, ValidatorFn[]]> = {};
    for (const key of Object.keys(rules)) controls[key] = ['', rules[key]];
    return controls;
  }
}
