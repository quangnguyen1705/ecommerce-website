import { FormControl, FormGroup } from '@angular/forms';
import { PaymentValidators } from './payment.validators';

describe('PaymentValidators', () => {
  const payment = (values: Record<string, string | number>) =>
    new FormGroup(Object.fromEntries(Object.entries(values).map(([k, v]) => [k, new FormControl(v)])));
  const now = new Date(2026, 11, 9);

  it('treats the current month as not yet expired', () => {
    expect(PaymentValidators.isExpirationValid(payment({ expirationMonth: 12, expirationYear: 2026 }), now)).toBeTrue();
    expect(PaymentValidators.isExpirationValid(payment({ expirationMonth: 11, expirationYear: 2026 }), now)).toBeFalse();
  });

  it('only accepts the demo card for the chosen type', () => {
    const ok = payment({ cardType: 'Visa', cardNumber: '4242424242424242', securityCode: '123', expirationMonth: 1, expirationYear: 2030 });
    expect(PaymentValidators.paymentError(ok)).toBe('');
    ok.get('cardNumber')!.setValue('4000000000000002');
    expect(PaymentValidators.paymentError(ok)).toContain('demo card number');
  });
});
