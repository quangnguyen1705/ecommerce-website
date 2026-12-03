import { textRules, messagesFor } from './validation-errors';
import { AbstractControl } from '@angular/forms';
import { ValidatorFn, Validators } from '@angular/forms';

export class CustomerValidators {
  static errors(field: string, control: AbstractControl | null): string[] {
    const labels: Record<string,string> = {firstName: 'First name', lastName: 'Last name', email: 'Email address'};
    return messagesFor(control, labels[field] || field);
  }
  static customerRules(): Record<string, ValidatorFn[]> {
    return {
      firstName: textRules(2, 50),
      lastName: textRules(2, 50),
      email: [Validators.required, Validators.email, Validators.maxLength(254)]
    };
  }
}
