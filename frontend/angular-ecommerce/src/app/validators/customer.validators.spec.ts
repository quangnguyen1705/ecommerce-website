import { FormControl } from '@angular/forms';
import { CustomerValidators } from './customer.validators';

describe('CustomerValidators', () => {
  const rules = CustomerValidators.customerRules();
  const valid = (field: string, value: string) => new FormControl(value, rules[field]).valid;

  it('validates email', () => {
    expect(valid('email', 'ann@example.com')).toBeTrue();
    expect(valid('email', 'nguyen.van+test@example.com')).toBeTrue();
    expect(valid('email', 'not-an-email')).toBeFalse();
    expect(valid('email', '<x>@example.com')).toBeFalse();
  });

  it('needs a dot in the email domain, like the API', () => {
    expect(valid('email', 'a@b')).toBeFalse();
    expect(valid('email', 'a@b.c')).toBeFalse();
    expect(valid('email', 'a@b.co')).toBeTrue();
  });

  it('rejects emails with accents or other non-ASCII letters', () => {
    expect(valid('email', 'nguyễn@example.com')).toBeFalse();
    expect(valid('email', 'lan@ví-dụ.vn')).toBeFalse();
    expect(valid('email', 'test@例え.jp')).toBeFalse();
  });

  it('shows one message when an email breaks two rules', () => {
    const control = new FormControl('not-an-email', rules['email']);
    control.markAsTouched();
    expect(control.errors?.['email']).toBeTruthy();
    expect(control.errors?.['pattern']).toBeTruthy();
    expect(CustomerValidators.errors('email', control).length).toBe(1);
  });

  it('requires at least two characters in a name', () => {
    expect(valid('firstName', 'A')).toBeFalse();
    expect(valid('firstName', 'Ann')).toBeTrue();
  });

  it('accepts names with accents, apostrophes, hyphens and other scripts', () => {
    for (const name of ['Nguyễn Văn', "O'Brien-Ánh", 'José-María', 'Zoë', '山田', 'Łukasz']) {
      expect(valid('firstName', name)).withContext(name).toBeTrue();
    }
  });

  it('keeps markup-like text as plain text (the page escapes it)', () => {
    expect(valid('lastName', '<script>alert(1)</script>')).toBeTrue();
  });

  it('rejects a name of only spaces', () => {
    expect(valid('firstName', '   ')).toBeFalse();
  });
});
