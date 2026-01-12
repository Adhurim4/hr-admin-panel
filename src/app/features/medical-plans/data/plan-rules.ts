import { AbstractControl, ValidationErrors, FormGroup, FormArray } from '@angular/forms';

export type CoverageKey = 'MM' | 'HSP' | 'RX' | 'DEN' | 'VIS' | 'OTH' | 'WVR' | 'SI';
export type ContributionType = 'CH44' | 'CH44_GSHP' | 'CH78' | 'NONE';

export type CoverageGroupValue = Record<CoverageKey, { employee: boolean; dependent: boolean }>;

export function atLeastOneCoverageValidator(group: AbstractControl): ValidationErrors | null {
  const v = group.value as CoverageGroupValue;
  const anySelected = Object.values(v).some(x => x?.employee || x?.dependent);
  return anySelected ? null : { noCoverageSelected: true };
}

export function isCoverageSelected(v: CoverageGroupValue, key: CoverageKey): boolean {
  return !!(v[key]?.employee || v[key]?.dependent);
}

export function isWaiverSelected(v: CoverageGroupValue): boolean {
  return isCoverageSelected(v, 'WVR');
}

export function isSelfInsuredSelected(v: CoverageGroupValue): boolean {
  return isCoverageSelected(v, 'SI');
}

export function applyWaiverRule(
  coveragesGroup: FormGroup,
  rates: FormArray,
  coverageKeys: CoverageKey[]
): void {
  const v = coveragesGroup.getRawValue() as CoverageGroupValue;
  const waiver = isWaiverSelected(v);

  for (const k of coverageKeys) {
    if (k === 'WVR') continue;

    const grp = coveragesGroup.get(k) as FormGroup | null;
    if (!grp) continue;

    if (waiver) {
      grp.patchValue({ employee: false, dependent: false }, { emitEvent: false });
      grp.disable({ emitEvent: false });
    } else {
      grp.enable({ emitEvent: false });
    }
  }

  if (waiver) {
    for (let i = rates.length - 1; i >= 0; i--) {
      const type = (rates.at(i) as FormGroup).get('coverageType')?.value as CoverageKey;
      if (type !== 'WVR') rates.removeAt(i);
    }
  }
}

export function applyContributionRule(
  contribution: ContributionType,
  rates: FormArray,
  formEnabled: boolean
): void {
  const none = contribution === 'NONE';

  for (const ctrl of rates.controls) {
    const row = ctrl as FormGroup;
    const dollarCtrl = row.get('districtDollar');
    const percentCtrl = row.get('districtPercent');
    if (!dollarCtrl || !percentCtrl) continue;

    if (none) {
      dollarCtrl.setValue(0, { emitEvent: false });
      percentCtrl.setValue(0, { emitEvent: false });
      dollarCtrl.disable({ emitEvent: false });
      percentCtrl.disable({ emitEvent: false });
    } else {
      if (formEnabled) {
        dollarCtrl.enable({ emitEvent: false });
        percentCtrl.enable({ emitEvent: false });
      }
    }
  }
}

export function applySelfInsuredRule(
  coveragesGroup: FormGroup,
  rates: FormArray,
  contribution: ContributionType
): void {
  if (contribution === 'NONE') return;

  const v = coveragesGroup.getRawValue() as CoverageGroupValue;
  const si = isSelfInsuredSelected(v);
  if (!si) return;

  for (const ctrl of rates.controls) {
    const row = ctrl as FormGroup;
    const rate = Number(row.get('rate')?.value) || 0;

    row.get('districtPercent')?.setValue(100, { emitEvent: false });
    row.get('districtDollar')?.setValue(+rate.toFixed(2), { emitEvent: false });
  }
}
