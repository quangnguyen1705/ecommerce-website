import { FormControl } from '@angular/forms';
import { ProductValidators } from './product.validators';

describe('ProductValidators', () => {
  it('rejects non-numbers and non-integers', () => {
    expect(ProductValidators.finiteNumber(new FormControl('abc'))).toEqual({ number: true });
    expect(ProductValidators.finiteNumber(new FormControl('12.5'))).toBeNull();
    expect(ProductValidators.integer(new FormControl('2.5'))).toEqual({ integer: true });
    expect(ProductValidators.integer(new FormControl(3))).toBeNull();
  });
});
