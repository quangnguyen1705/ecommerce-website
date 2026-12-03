import { textRules, messagesFor } from './validation-errors';
import { AbstractControl, ValidatorFn, Validators } from '@angular/forms';

export class PaymentValidators {
  private static readonly testCards: Readonly<Record<string, string>> = {
    Visa: '4242424242424242', Mastercard: '5555555555554444',
    'American Express': '378282246310005', Discover: '6011111111111117'
  };

  static errors(field: string, payment: AbstractControl): string[] {
    const control = payment.get(field);
    const labels: Record<string,string> = {cardType:'Card type', nameOnCard:'Name on card', cardNumber:'Card number', securityCode:'Security code (CVV)', expirationMonth:'Expiration month', expirationYear:'Expiration year'};
    const type = payment.get('cardType')?.value;
    const expected = this.selectedTestCard(type);
    const format = field === 'cardNumber' ? 'Card number must contain 15–16 digits without spaces.' : 'CVV must contain 3–4 digits.';
    const errors = messagesFor(control, labels[field] || field, {pattern:format});
    if (!control?.touched || errors.length) return errors;
    if (field === 'cardType' && type && !expected) return ['Select a supported card type.'];
    if (field === 'cardNumber' && expected && control.value !== expected) return [`For ${type}, enter demo card number ${expected}.`];
    if (field === 'securityCode' && expected && control.value !== this.selectedTestCvv(type)) return [`For ${type}, enter demo CVV ${this.selectedTestCvv(type)}.`];
    if (field === 'expirationYear' && payment.get('expirationMonth')?.value && control.value && !this.isExpirationValid(payment)) return ['The selected expiration date has passed or is invalid.'];
    return errors;
  }
  static paymentRules(): Record<string, ValidatorFn[]> {
    return {
      cardType: [Validators.required],
      nameOnCard: textRules(1, 100),
      cardNumber: [Validators.required, Validators.pattern(/^\d{15,16}$/)],
      securityCode: [Validators.required, Validators.pattern(/^\d{3,4}$/)],
      expirationMonth: [Validators.required],
      expirationYear: [Validators.required]
    };
  }

  static isExpirationValid(payment: AbstractControl, now = new Date()): boolean {
    const month = Number(payment.get('expirationMonth')?.value);
    const year = Number(payment.get('expirationYear')?.value);
    return Number.isInteger(month) && Number.isInteger(year) && month >= 1 && month <= 12 &&
      (year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1));
  }

  static selectedTestCard(type: string): string {
    return Object.prototype.hasOwnProperty.call(this.testCards, type) ? this.testCards[type] : '';
  }

  static selectedTestCvv(type: string): string {
    return type === 'American Express' ? '1234' : '123';
  }

  // Demo only. Never use this as real payment verification.
  static paymentError(payment: AbstractControl): string {
    if (!this.isExpirationValid(payment)) return 'The selected card expiration date has passed.';
    const type = payment.get('cardType')?.value;
    const expected = this.selectedTestCard(type);
    const cvv = this.selectedTestCvv(type);
    if (!expected) return 'Select a supported card type.';
    if (payment.get('cardNumber')?.value !== expected) return `For ${type}, enter demo card number ${expected}.`;
    if (payment.get('securityCode')?.value !== cvv) return `For ${type}, enter demo CVV ${cvv}.`;
    return '';
  }
}
