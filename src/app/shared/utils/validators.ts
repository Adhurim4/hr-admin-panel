import { AbstractControl, AsyncValidatorFn, ValidationErrors } from '@angular/forms';
import { CoverageCodesStore } from '../../features/coverage-codes/data/coverage-codes.store';
import { MedicalPlansStore } from '../../features/medical-plans/data/medical-plans.store';

export function uniqueCoverageCodeValidator(
  store: CoverageCodesStore,
  getIgnoreId: () => string | null
): AsyncValidatorFn {
  return (control: AbstractControl): Promise<ValidationErrors | null> => {
    const value = String(control.value ?? '').trim();
    if (!value) return Promise.resolve(null);

    const ignoreId = getIgnoreId();

    return new Promise(resolve => {
      setTimeout(() => {
        const exists = store.codeExists(value, ignoreId ?? undefined);
        resolve(exists ? { codeTaken: true } : null);
      }, 200);
    });
  };
}

export function uniquePlanCodeValidator(
  store: MedicalPlansStore,
  getIgnoreId: () => string | null
): AsyncValidatorFn {
  return (control: AbstractControl): Promise<ValidationErrors | null> => {
    const value = String(control.value ?? '').trim();
    if (!value) return Promise.resolve(null);

    const ignoreId = getIgnoreId();

    return new Promise(resolve => {
      setTimeout(() => {
        const exists = store.planCodeExists(value, ignoreId ?? undefined);
        resolve(exists ? { planCodeTaken: true } : null);
      }, 200);
    });
  };
}
