import { AbstractControl, ValidatorFn, Validators } from '@angular/forms';
import { translate } from '../i18n/translate';

export type ErrorMessages = Record<string, Record<string, string>>;
export function textRules(min: number, max: number): ValidatorFn[] {
  return [Validators.required, Validators.minLength(min), Validators.maxLength(max),
    control => typeof control.value === 'string' && control.value.length > 0 && !control.value.trim() ? { whitespace: true } : null];
}
/**
 * Error text for a touched control, in the active language.
 * `label` and the `messages` overrides are message keys (plain text is shown as is).
 * Messages are built on every call, so they follow a language switch.
 */
export function messagesFor(control: AbstractControl | null, label: string,
    messages: Record<string, string> = {}): string[] {
  if (!control || !control.touched || !control.errors) return [];
  const errors = control.errors;
  const name = translate(label);
  const defaults: Record<string, string> = {
    required: translate('validation.required', { label: name }),
    whitespace: translate('validation.whitespace', { label: name }),
    minlength: translate('validation.minlength', { label: name, length: errors['minlength']?.requiredLength }),
    maxlength: translate('validation.maxlength', { label: name, length: errors['maxlength']?.requiredLength }),
    email: translate('validation.email'),
    min: translate('validation.min', { label: name, min: errors['min']?.min }),
    max: translate('validation.max', { label: name, max: errors['max']?.max }),
    integer: translate('validation.integer', { label: name })
  };
  const override = (key: string) => messages[key] ? translate(messages[key], { label: name }) : '';
  if (errors['required']) return [override('required') || defaults['required']];
  if (errors['whitespace']) return [defaults['whitespace']];
  // Two validators can describe the same problem (email + pattern): show it once.
  return [...new Set(Object.keys(errors).map(key => override(key) || defaults[key] || translate('validation.failed', { label: name, key })))];
}
