import { FormControl } from '@angular/forms';
import { CustomerValidators } from './customer.validators';

describe('CustomerValidators', () => {
  const rules = CustomerValidators.customerRules();

  it('validates email', () => {
    expect(new FormControl('ann@example.com', rules['email']).valid).toBeTrue();
    expect(new FormControl('not-an-email', rules['email']).valid).toBeFalse();
  });

  it('requires at least two characters in a name', () => {
    expect(new FormControl('A', rules['firstName']).valid).toBeFalse();
    expect(new FormControl('Ann', rules['firstName']).valid).toBeTrue();
  });
});
