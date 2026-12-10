import { textRules, messagesFor } from './validation-errors';
import { AbstractControl } from '@angular/forms';
import { ValidatorFn, Validators } from '@angular/forms';

/** something@domain.tld in plain ASCII (no accents), no spaces; kept in step with CheckoutServiceImpl. */
export const EMAIL_PATTERN = /^[!-?A-~]+@[!-?A-~]+\.[!-?A-~]{2,}$/;

export class CustomerValidators {
  static errors(field: string, control: AbstractControl | null): string[] {
    // A missing top-level domain shows the same message as any other bad address.
    return messagesFor(control, ['firstName', 'lastName', 'email'].includes(field) ? `field.${field}` : field,
      { pattern: 'validation.email' });
  }
  static customerRules(): Record<string, ValidatorFn[]> {
    return {
      firstName: textRules(2, 50),
      lastName: textRules(2, 50),
      // Validators.email alone accepts "a@b"; the pattern also needs a dot in the domain, like the API.
      email: [Validators.required, Validators.email, Validators.pattern(EMAIL_PATTERN), Validators.maxLength(254)]
    };
  }
}
