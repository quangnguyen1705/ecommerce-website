import { CheckoutValidators } from './checkout.validators';

describe('CheckoutValidators', () => {
  it('turns rules into form control configs with empty values', () => {
    const controls = CheckoutValidators.controls(CheckoutValidators.customerRules());
    expect(Object.keys(controls)).toEqual(['firstName', 'lastName', 'email']);
    expect(controls['email'][0]).toBe('');
  });
});
