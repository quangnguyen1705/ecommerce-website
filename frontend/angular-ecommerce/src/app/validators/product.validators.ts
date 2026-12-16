import { textRules, messagesFor } from './validation-errors';
import { ValidatorFn, Validators, AbstractControl, ValidationErrors } from '@angular/forms';

// Optional rules for a future admin product form. Not used by checkout.
export class ProductValidators {
  static errors(field: string, control: AbstractControl | null): string[] {
    const known = ['sku', 'name', 'description', 'unitPrice', 'imageUrl', 'unitsInStock'];
    return messagesFor(control, known.includes(field) ? `field.${field}` : field, {number: 'validation.number'});
  }
  static finiteNumber(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (value === null || value === undefined || value === '') return null;
    return (typeof value === 'number' || (typeof value === 'string' && value.trim() !== '')) && Number.isFinite(Number(value)) ? null : {number:true};
  }
  static productRules(): Record<string, ValidatorFn[]> {
    return {
      sku: textRules(1, 100),
      name: textRules(1, 200),
      description: textRules(1, 5000),
      unitPrice: [Validators.required, Validators.min(0), this.finiteNumber],
      imageUrl: textRules(1, 2048),
      active: [],
      unitsInStock: [Validators.required, Validators.min(0), this.finiteNumber, this.integer]
    };
  }

  static integer(control: AbstractControl): ValidationErrors | null {
    const value = control.value;
    if (value === null || value === undefined || value === '') return null;
    return Number.isInteger(Number(value)) ? null : { integer: true };
  }
}
