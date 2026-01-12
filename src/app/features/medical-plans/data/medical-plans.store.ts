 import { computed, effect, Injectable, signal } from '@angular/core';
import { MedicalPlan } from '../../../shared/models/medical-plan.model';
import { MOCK_MEDICAL_PLANS } from '../../../shared/models/mock-data';
import { StorageService } from '../../../core/services/storage.service';

const STORAGE_KEY = 'hr_admin_medical_plans';

const COVERAGE_LABELS: Record<string, string> = {
  MM: 'Major Medical',
  HSP: 'Hospitalization',
  RX: 'Prescription',
  DEN: 'Dental',
  VIS: 'Vision',
  OTH: 'Other',
  WVR: 'Waiver Plan',
  SI: 'Self Insured',
};

type CoverageSelectionLike = {
  type: string;
  employee: boolean;
  dependent: boolean;
};

@Injectable({ providedIn: 'root' })
export class MedicalPlansStore {
  readonly plans = signal<MedicalPlan[]>([]);
  readonly totalPlans = computed(() => this.plans().length);

  constructor(private storage: StorageService) {
    const initial = this.storage.read<MedicalPlan[]>(STORAGE_KEY, MOCK_MEDICAL_PLANS);
    this.plans.set(initial);

    effect(() => {
      this.storage.write(STORAGE_KEY, this.plans());
    });
  }

  isCoverageCodeUsed(code: string): boolean {
    const normalized = code.trim().toUpperCase();

    return this.plans().some((p) => {
      const usedInRates = (p.rates ?? []).some((r) => 
        (r.coverageCode ?? '').toUpperCase() === normalized
      );
      
      const usedInCoverages = (p.coverages ?? []).some((c: any) => 
        c.type?.toUpperCase() === normalized
      );
      
      return usedInRates || usedInCoverages;
    });
  }

  canDeletePlan(plan: MedicalPlan): boolean {
    return plan.assignedEmployees === 0;
  }

  coverageSummary(plan: MedicalPlan): string {
    const coverages = (plan.coverages ?? []) as unknown as CoverageSelectionLike[];

    const types: string[] = coverages
      .filter((c) => !!c && (c.employee || c.dependent))
      .map((c) => c.type);

    const unique = Array.from(new Set(types));

    const labels = unique.map((t) => COVERAGE_LABELS[t] ?? t);

    return labels.join(', ');
  }

  getById(id: string): MedicalPlan | undefined {
    return this.plans().find((p) => p.id === id);
  }

  planCodeExists(planCode: string, ignoreId?: string): boolean {
    const normalized = planCode.trim().toUpperCase();
    return this.plans().some(
      (p) => p.planCode.toUpperCase() === normalized && p.id !== ignoreId
    );
  }

  add(payload: Omit<MedicalPlan, 'id'>): void {
    const newItem: MedicalPlan = {
      id: crypto.randomUUID(),
      planCode: payload.planCode.trim().toUpperCase(),
      planName: payload.planName.trim(),
      active: payload.active,
      coverages: payload.coverages,
      contribution: payload.contribution,
      assignedEmployees: payload.assignedEmployees ?? 0,
      rates: payload.rates ?? [],
    };

    this.plans.update((list) => [...list, newItem]);
  }

  update(id: string, payload: Omit<MedicalPlan, 'id'>): void {
    this.plans.update((list) =>
      list.map((item) =>
        item.id === id
          ? {
              ...item,
              planCode: payload.planCode.trim().toUpperCase(),
              planName: payload.planName.trim(),
              active: payload.active,
              coverages: payload.coverages,
              contribution: payload.contribution,
              assignedEmployees: payload.assignedEmployees ?? item.assignedEmployees,
              rates: payload.rates ?? item.rates,
            }
          : item
      )
    );
  }

  canDeletePlanById(id: string): boolean {
    const plan = this.getById(id);
    if (!plan) return false;
    return plan.assignedEmployees === 0;
  }

  delete(id: string): boolean {
    if (!this.canDeletePlanById(id)) return false;

    this.plans.update((list) => list.filter((p) => p.id !== id));
    return true;
  }
}
