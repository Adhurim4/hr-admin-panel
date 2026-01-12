import { computed, effect, Injectable, signal } from '@angular/core';
import { CoverageCode } from '../../../shared/models/coverage-code.model';
import { MOCK_COVERAGE_CODES } from '../../../shared/models/mock-data';
import { StorageService } from '../../../core/services/storage.service';
import { MedicalPlansStore } from '../../medical-plans/data/medical-plans.store';

const STORAGE_KEY = 'hr_admin_coverage_codes';

@Injectable({ providedIn: 'root' })
export class CoverageCodesStore {
  readonly codes = signal<CoverageCode[]>([]);

  readonly totalCodes = computed(() => this.codes().length);
  readonly activeCodes = computed(() => this.codes().filter(c => c.active));

constructor(private storage: StorageService, private plansStore: MedicalPlansStore) {
  const initial = this.storage.read<CoverageCode[]>(STORAGE_KEY, MOCK_COVERAGE_CODES);
  this.codes.set(initial);

  effect(() => {
    this.storage.write(STORAGE_KEY, this.codes());
  });
}

  getById(id: string): CoverageCode | undefined {
    return this.codes().find(c => c.id === id);
  }

  codeExists(code: string, ignoreId?: string): boolean {
    const normalized = code.trim().toUpperCase();
    return this.codes().some(c =>
      c.code.toUpperCase() === normalized && c.id !== ignoreId
    );
  }

  add(payload: Omit<CoverageCode, 'id'>): void {
    const newItem: CoverageCode = {
      id: crypto.randomUUID(),
      code: payload.code.trim().toUpperCase(),
      description: (payload.description ?? '').trim(),
      active: payload.active,
    };

    this.codes.update(list => [...list, newItem]);
  }

  update(id: string, payload: Omit<CoverageCode, 'id'>): void {
    this.codes.update(list =>
      list.map(item =>
        item.id === id
          ? {
              ...item,
              code: payload.code.trim().toUpperCase(),
              description: (payload.description ?? '').trim(),
              active: payload.active,
            }
          : item
      )
    );
  }
  canDeleteCode(codeId: string): boolean {
  const item = this.getById(codeId);
  if (!item) return false;

  return !this.plansStore.isCoverageCodeUsed(item.code);
}
delete(codeId: string): boolean {
  if (!this.canDeleteCode(codeId)) return false;

  this.codes.update(list => list.filter(c => c.id !== codeId));
  return true;
}

}
