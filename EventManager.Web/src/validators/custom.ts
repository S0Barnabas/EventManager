import {AbstractControl, ValidationErrors, ValidatorFn} from '@angular/forms';

export function whiteSpaceValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) return null;
    const isWhiteSpace = /^\s*$/g.test(control.value);
    return isWhiteSpace ? { whiteSpace: { value: control.value } } : null;
  }
}

export function passwordFormatValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const hasWhiteSpace = /\s/g.test(control.value);
    const hasRequiredCharacters = /[a-zA-Z\d]/g.test(control.value);
    return hasWhiteSpace || !hasRequiredCharacters ? { passwordFormat: { value: control.value } } : null;
  }
}
