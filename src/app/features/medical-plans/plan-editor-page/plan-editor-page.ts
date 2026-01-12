import {
  Component,
  ChangeDetectionStrategy,
  DestroyRef,
  inject,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormArray,
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { MedicalPlansStore } from '../data/medical-plans.store';
import { CoverageCodesStore } from '../../coverage-codes/data/coverage-codes.store';
import { uniquePlanCodeValidator } from '../../../shared/utils/validators';

import type {
  CoverageSelection,
  PlanRate,
} from '../../../shared/models/medical-plan.model';

import {
  atLeastOneCoverageValidator,
  applyWaiverRule,
  applyContributionRule,
  applySelfInsuredRule,
  type CoverageKey,
  type ContributionType,
} from '../data/plan-rules';

type CoverageGroupValue = Record<CoverageKey, { employee: boolean; dependent: boolean }>;

type RateFormValue = {
  coverageType: CoverageKey;
  coverageCode: string;
  rate: number;
  projectedRate: number;
  districtDollar: number;
  districtPercent: number;
};

@Component({
  selector: 'app-plan-editor-page',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatButtonModule,
    MatRadioModule,
    MatSelectModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './plan-editor-page.html',
  styleUrl: './plan-editor-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlanEditorPage {
  private readonly destroyRef = inject(DestroyRef);

  readonly coverageOptions = computed(() => {
    return this.codesStore.activeCodes().map(code => ({
      key: code.code as CoverageKey,
      label: code.description
    }));
  });

  readonly editId: string | null;
  isSaving = signal(false);
  readonly addRateTypeCtrl = new FormControl<CoverageKey | ''>('', { nonNullable: true });

  readonly form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    public plansStore: MedicalPlansStore,
    public codesStore: CoverageCodesStore
  ) {
    this.editId = this.route.snapshot.paramMap.get('id');

    const coveragesGroup: Record<string, FormGroup> = {};
    this.codesStore.activeCodes().forEach(code => {
      coveragesGroup[code.code] = this.fb.group({
        employee: this.fb.control(false, { nonNullable: true }),
        dependent: this.fb.control(false, { nonNullable: true }),
      });
    });

    const coverages = this.fb.group(
      coveragesGroup,
      { validators: [atLeastOneCoverageValidator] }
    );

    const rates = this.fb.array<FormGroup>([]);

    this.form = this.fb.group({
      planCode: this.fb.control('', {
        nonNullable: true,
        validators: [Validators.required],
        asyncValidators: [uniquePlanCodeValidator(this.plansStore, () => this.editId)],
        updateOn: 'blur',
      }),
      planName: this.fb.control('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      active: this.fb.control(true, { nonNullable: true }),
      assignedEmployees: this.fb.control(0, {
        nonNullable: true,
        validators: [Validators.min(0)],
      }),
      coverages,
      contribution: this.fb.control<ContributionType>('CH44', { nonNullable: true }),
      rates,
    });

    if (this.editId) {
      const existing = this.plansStore.getById(this.editId);
      if (!existing) {
        this.router.navigateByUrl('/medical-plans');
        return;
      }

      this.form.patchValue({
        planCode: existing.planCode,
        planName: existing.planName,
        active: existing.active,
        assignedEmployees: existing.assignedEmployees,
        contribution: existing.contribution as ContributionType,
      });

      for (const c of existing.coverages ?? []) {
        const key = c.type as CoverageKey;
        const grp = this.coveragesGroup.get(key) as FormGroup | null;
        if (!grp) continue;

        grp.patchValue(
          { employee: !!c.employee, dependent: !!c.dependent },
          { emitEvent: false }
        );
      }

      for (const r of existing.rates ?? []) {
        this.addRateRow(r.coverageType as CoverageKey, r);
      }
    }

    this.coveragesGroup.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        applyWaiverRule(this.coveragesGroup, this.rates, this.coverageOptions().map(o => o.key));
        applySelfInsuredRule(
          this.coveragesGroup,
          this.rates,
          this.form.get('contribution')!.value as ContributionType
        );
      });

    this.form
      .get('contribution')!
      .valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((v) => {
        const contribution = v as ContributionType;
        applyContributionRule(contribution, this.rates, this.form.enabled);
        applySelfInsuredRule(this.coveragesGroup, this.rates, contribution);
      });

    this.form
      .get('active')!
      .valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isActive) => {
        if (!isActive) {
          this.form.disable({ emitEvent: false });
          this.form.get('active')!.enable({ emitEvent: false });
        } else {
          this.form.enable({ emitEvent: false });

          const contribution = this.form.get('contribution')!.value as ContributionType;
          applyContributionRule(contribution, this.rates, this.form.enabled);
          applySelfInsuredRule(this.coveragesGroup, this.rates, contribution);
        }
      });

    applyWaiverRule(this.coveragesGroup, this.rates, this.coverageOptions().map(o => o.key));
    {
      const contribution = this.form.get('contribution')!.value as ContributionType;
      applyContributionRule(contribution, this.rates, this.form.enabled);
      applySelfInsuredRule(this.coveragesGroup, this.rates, contribution);
    }

    if (this.form.get('active')!.value === false) {
      this.form.disable({ emitEvent: false });
      this.form.get('active')!.enable({ emitEvent: false });
    }
  }

  get isEdit(): boolean {
    return !!this.editId;
  }

  get coveragesGroup(): FormGroup {
    return this.form.get('coverages') as FormGroup;
  }

  get rates(): FormArray<FormGroup> {
    return this.form.get('rates') as FormArray<FormGroup>;
  }

  selectedCoverageTypes(): CoverageKey[] {
    const v = this.coveragesGroup.getRawValue() as CoverageGroupValue;
    return (Object.keys(v) as CoverageKey[]).filter(
      (k) => v[k]?.employee || v[k]?.dependent
    );
  }

  availableRateTypes(): CoverageKey[] {
    const selected = this.selectedCoverageTypes();
    const already = this.rates.controls.map(
      (r) => r.get('coverageType')!.value as CoverageKey
    );
    return selected.filter((t) => !already.includes(t));
  }

  addRateFromUI(): void {
    const type = this.addRateTypeCtrl.value;
    if (!type) return;

    const exists = this.rates.controls.some(
      (r) => (r.get('coverageType')!.value as CoverageKey) === type
    );
    if (exists) return;

    this.addRateRow(type);
    this.addRateTypeCtrl.setValue('');
  }

  removeRateRow(index: number): void {
    const row = this.rates.at(index);
    const type = row.get('coverageType')!.value as CoverageKey;

    this.rates.removeAt(index);

    const grp = this.coveragesGroup.get(type) as FormGroup | null;
    if (grp) {
      grp.patchValue({ employee: false, dependent: false }, { emitEvent: false });
    }

    applyWaiverRule(this.coveragesGroup, this.rates, this.coverageOptions().map(o => o.key));
    const contribution = this.form.get('contribution')!.value as ContributionType;
    applyContributionRule(contribution, this.rates, this.form.enabled);
    applySelfInsuredRule(this.coveragesGroup, this.rates, contribution);
  }

  private addRateRow(type: CoverageKey, initial?: Partial<PlanRate>): void {
    const row = this.fb.group({
      coverageType: this.fb.control<CoverageKey>(type, { nonNullable: true }),
      rate: this.fb.control<number>(initial?.rate ?? 0, { nonNullable: true }),
      projectedRate: this.fb.control<number>(initial?.projectedRate ?? 0, { nonNullable: true }),
      districtDollar: this.fb.control<number>(initial?.districtDollar ?? 0, { nonNullable: true }),
      districtPercent: this.fb.control<number>(initial?.districtPercent ?? 0, { nonNullable: true }),
    });

    let updating = false;
    const rateCtrl = row.get('rate') as FormControl<number>;
    const dollarCtrl = row.get('districtDollar') as FormControl<number>;
    const percentCtrl = row.get('districtPercent') as FormControl<number>;

    dollarCtrl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((dollar) => {
        if (updating) return;
        const rate = Number(rateCtrl.value) || 0;
        if (rate <= 0) return;

        updating = true;
        const pct = (Number(dollar) / rate) * 100;
        percentCtrl.setValue(Number.isFinite(pct) ? +pct.toFixed(2) : 0, { emitEvent: false });
        updating = false;
      });

    percentCtrl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((pct) => {
        if (updating) return;
        const rate = Number(rateCtrl.value) || 0;
        if (rate <= 0) return;

        updating = true;
        const dollar = (rate * Number(pct)) / 100;
        dollarCtrl.setValue(Number.isFinite(dollar) ? +dollar.toFixed(2) : 0, { emitEvent: false });
        updating = false;
      });

    rateCtrl.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        const contribution = this.form.get('contribution')!.value as ContributionType;
        applySelfInsuredRule(this.coveragesGroup, this.rates, contribution);
      });

    this.rates.push(row);
    const contribution = this.form.get('contribution')!.value as ContributionType;
    applyContributionRule(contribution, this.rates, this.form.enabled);
    applySelfInsuredRule(this.coveragesGroup, this.rates, contribution);
  }

  onSave(): void {
    this.form.markAllAsTouched();
    this.coveragesGroup.markAllAsTouched();

    if (this.form.invalid) return;

    this.isSaving.set(true);

    setTimeout(() => {
      const selectedTypes = this.selectedCoverageTypes();

      const coveragesPayload: CoverageSelection[] = selectedTypes.map((t) => {
        const grp = this.coveragesGroup.get(t) as FormGroup;
        const v = grp.getRawValue() as { employee: boolean; dependent: boolean };
        return { type: t, employee: !!v.employee, dependent: !!v.dependent };
      });

      const rawRates = this.rates.getRawValue() as RateFormValue[];
      const ratesPayload: PlanRate[] = rawRates.map((r) => ({
        coverageType: r.coverageType,
        coverageCode: r.coverageType,
        rate: Number(r.rate) || 0,
        projectedRate: Number(r.projectedRate) || 0,
        districtDollar: Number(r.districtDollar) || 0,
        districtPercent: Number(r.districtPercent) || 0,
      }));

      const payload = {
        planCode: this.form.get('planCode')!.value,
        planName: this.form.get('planName')!.value,
        active: this.form.get('active')!.value,
        assignedEmployees: this.form.get('assignedEmployees')!.value,
        coverages: coveragesPayload,
        contribution: this.form.get('contribution')!.value as ContributionType,
        rates: ratesPayload,
      };

      if (this.isEdit && this.editId) {
        this.plansStore.update(this.editId, payload);
      } else {
        this.plansStore.add(payload);
      }

      this.isSaving.set(false);
      this.router.navigateByUrl('/medical-plans');
    }, 800);
  }

  onCancel(): void {
    this.router.navigateByUrl('/medical-plans');
  }
}
