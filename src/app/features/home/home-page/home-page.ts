import { Component, ChangeDetectionStrategy } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

import { CoverageCodesStore } from '../../coverage-codes/data/coverage-codes.store';
import { MedicalPlansStore } from '../../medical-plans/data/medical-plans.store';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [MatCardModule],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomePage {
  constructor(
    public codesStore: CoverageCodesStore,
    public plansStore: MedicalPlansStore
  ) {}
}
