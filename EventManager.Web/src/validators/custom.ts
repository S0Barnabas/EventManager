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
    const hasLowercase = /[a-z]/g.test(control.value);
    const hasUppercase = /[A-Z]/g.test(control.value);
    const hasDigit = /[0-9]/g.test(control.value);
    const hasRequiredCharacters = hasLowercase && hasUppercase && hasDigit;
    return hasWhiteSpace || !hasRequiredCharacters ? { passwordFormat: { value: control.value } } : null;
  }
}
