import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export class PasswordValidator {
    static strongPassword(): ValidatorFn {
        return (control: AbstractControl): ValidationErrors | null => {
            const value = control.value;
            if (!value) return null;

            const errors: ValidationErrors = {};

            if (value.length < 6) {
                errors['PasswordTooShort'] = 'Passwords must be at least 6 characters.';
            }

            if (!/[A-Z]/.test(value)) {
                errors['PasswordRequiresUpper'] = 'Passwords must have at least one uppercase (A-Z).';
            }

            if (!/[0-9]/.test(value)) {
                errors['PasswordRequiresDigit'] = 'Passwords must have at least one digit (0-9).';
            }

            if (!/[^a-zA-Z0-9]/.test(value)) {
                errors['PasswordRequiresNonAlphanumeric'] = 'Passwords must have at least one non-alphanumeric character.';
            }

            return Object.keys(errors).length ? errors : null;
        };
    }

    static passwordMatchValidator: ValidatorFn = (group: AbstractControl): ValidationErrors | null => {
        const password = group.get('password');
        const confirmPassword = group.get('confirmPassword');

        if (!password || !confirmPassword) return null;

        if (confirmPassword.errors && !confirmPassword.errors['mismatch']) {
            // If confirmPassword already has other errors, don't overwrite them
            return null;
        }

        if (password.value !== confirmPassword.value) {
            confirmPassword.setErrors({ mismatch: true });
            return { mismatch: true };
        } else {
            confirmPassword.setErrors(null);
            return null;
        }
    };

}
