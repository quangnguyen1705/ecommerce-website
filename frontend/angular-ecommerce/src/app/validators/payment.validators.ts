import { textRules, messagesFor } from './validation-errors';
import { AbstractControl, ValidatorFn, Validators } from '@angular/forms';
import { translate } from '../i18n/translate';

export class PaymentValidators {
  private static readonly testCards: Readonly<Record<string, string>> = {
    Visa: '4242424242424242', Mastercard: '5555555555554444',
    'American Express': '378282246310005', Discover: '6011111111111117'
  };

  static errors(field: string, payment: AbstractControl): string[] {
    const control = payment.get(field);
    const known = ['cardType', 'nameOnCard', 'cardNumber', 'securityCode', 'expirationMonth', 'expirationYear'];
    const type = payment.get('cardType')?.value;
    const expected = this.selectedTestCard(type);
    const format = field === 'cardNumber' ? 'validation.cardNumberFormat' : 'validation.cvvFormat';
    const errors = messagesFor(control, known.includes(field) ? `field.${field}` : field, {pattern:format});
    if (!control?.touched || errors.length) return errors;
    if (field === 'cardType' && type && !expected) return [translate('validation.unsupportedCard')];
    if (field === 'cardNumber' && expected && control.value !== expected) return [translate('validation.demoCardNumber', { type, number: expected })];
    if (field === 'securityCode' && expected && control.value !== this.selectedTestCvv(type)) return [translate('validation.demoCvv', { type, cvv: this.selectedTestCvv(type) })];
    if (field === 'expirationYear' && payment.get('expirationMonth')?.value && control.value && !this.isExpirationValid(payment)) return [translate('validation.expirationInvalid')];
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
    if (!this.isExpirationValid(payment)) return translate('validation.cardExpired');
    const type = payment.get('cardType')?.value;
    const expected = this.selectedTestCard(type);
    const cvv = this.selectedTestCvv(type);
    if (!expected) return translate('validation.unsupportedCard');
    if (payment.get('cardNumber')?.value !== expected) return translate('validation.demoCardNumber', { type, number: expected });
    if (payment.get('securityCode')?.value !== cvv) return translate('validation.demoCvv', { type, cvv });
    return '';
  }
}
