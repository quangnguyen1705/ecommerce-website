import { AbstractControl, ValidatorFn, Validators } from '@angular/forms';

export type ErrorMessages = Record<string, Record<string, string>>;
export function textRules(min: number, max: number): ValidatorFn[] {
  return [Validators.required, Validators.minLength(min), Validators.maxLength(max),
    control => typeof control.value === 'string' && control.value.length > 0 && !control.value.trim() ? { whitespace: true } : null];
}
export function messagesFor(control: AbstractControl | null, label: string,
    messages: Record<string, string> = {}): string[] {
  if (!control || !control.touched || !control.errors) return [];
  const errors = control.errors;
  const defaults: Record<string, string> = {
    required: `${label} is required.`,
    whitespace: `${label} cannot contain only spaces.`,
    minlength: `${label} must contain at least ${errors['minlength']?.requiredLength} characters.`,
    maxlength: `${label} must contain no more than ${errors['maxlength']?.requiredLength} characters.`,
    email: 'Enter a valid email address (e.g., name@example.com).',
    min: `${label} must be at least ${errors['min']?.min}.`,
    max: `${label} must be no greater than ${errors['max']?.max}.`,
    integer: `${label} must be a whole number.`
  };
  if (errors['required']) return [messages['required'] || defaults['required']];
  if (errors['whitespace']) return [defaults['whitespace']];
  return Object.keys(errors).map(key => messages[key] || defaults[key] || `${label}: validation failed (${key}).`);
}
