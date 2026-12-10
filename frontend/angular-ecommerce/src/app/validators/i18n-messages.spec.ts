import { FormControl, FormGroup } from '@angular/forms';
import { findLanguage } from '../i18n/languages';
import { setActiveLanguage } from '../i18n/translate';
import { AddressValidators } from './address.validators';
import { CustomerValidators } from './customer.validators';
import { PaymentValidators } from './payment.validators';

/** Form errors are built on each check, so they follow the shopper's language. */
describe('validation messages in other languages', () => {
  afterEach(() => setActiveLanguage(findLanguage('en')!));

  function touched(value: string, validators = CustomerValidators.customerRules()['firstName']): FormControl {
    const control = new FormControl(value, validators);
    control.markAsTouched();
    return control;
  }

  it('are English by default', () => {
    expect(CustomerValidators.errors('firstName', touched(''))).toEqual(['First name is required.']);
  });

  it('are Vietnamese after switching', () => {
    setActiveLanguage(findLanguage('vi')!);
    expect(CustomerValidators.errors('firstName', touched(''))).toEqual(['Vui lòng nhập Tên.']);
    expect(CustomerValidators.errors('firstName', touched('A'))).toEqual(['Tên phải có ít nhất 2 ký tự.']);
  });

  it('translate country-specific postal code hints', () => {
    setActiveLanguage(findLanguage('ja')!);
    const zip = new FormControl('abc', AddressValidators.postalRules('US'));
    zip.markAsTouched();
    expect(AddressValidators.errors('zipCode', zip, 'US')[0]).toContain('ZIP コード');
  });

  it('translate the demo card hints, keeping the card number', () => {
    setActiveLanguage(findLanguage('ko')!);
    const payment = new FormGroup({
      cardType: new FormControl('Visa'), cardNumber: new FormControl('4111111111111111'),
      securityCode: new FormControl('123'), expirationMonth: new FormControl('12'), expirationYear: new FormControl('2099')
    });
    payment.get('cardNumber')!.markAsTouched();
    expect(PaymentValidators.errors('cardNumber', payment)).toEqual(['Visa 카드는 데모 카드 번호 4242424242424242을(를) 입력하세요.']);
  });
});
