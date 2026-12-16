import { BillingValidators } from './billing.validators';

describe('BillingValidators', () => {
  it('requires the same address fields as shipping', () => {
    expect(Object.keys(BillingValidators.billingRules()).sort())
      .toEqual(['city', 'country', 'state', 'street', 'zipCode']);
  });
});
