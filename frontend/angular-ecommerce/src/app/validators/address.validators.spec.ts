import { FormControl } from '@angular/forms';
import { AddressValidators } from './address.validators';

describe('AddressValidators', () => {
  const valid = (code: string, value: string) =>
    new FormControl(value, AddressValidators.postalRules(code)).valid;

  it('checks postal codes per country', () => {
    expect(valid('US', '95121')).toBeTrue();
    expect(valid('US', '95121-1234')).toBeTrue();
    expect(valid('US', '951')).toBeFalse();
    expect(valid('CA', 'K1A 0B1')).toBeTrue();
    expect(valid('IN', '012345')).toBeFalse();
  });

  it('accepts any short postal code for other countries', () => {
    expect(valid('VN', '700000')).toBeTrue();
    expect(valid('VN', '')).toBeFalse();
  });
});
