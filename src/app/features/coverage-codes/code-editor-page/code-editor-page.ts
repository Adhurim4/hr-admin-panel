import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { CoverageCodesStore } from '../data/coverage-codes.store';
import { uniqueCoverageCodeValidator } from '../../../shared/utils/validators';

@Component({
  selector: 'app-code-editor-page',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatButtonModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './code-editor-page.html',
  styleUrl: './code-editor-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CodeEditorPage {
  readonly editId: string | null;

  readonly form;

  isSaving = signal(false);

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    public store: CoverageCodesStore
  ) {
 
    this.editId = this.route.snapshot.paramMap.get('id');

 
    this.form = this.fb.group({
      code: this.fb.control('', {
        nonNullable: true,
        validators: [Validators.required],
        asyncValidators: [uniqueCoverageCodeValidator(this.store, () => this.editId)],
        updateOn: 'blur',
      }),
      description: this.fb.control('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
      active: this.fb.control(true, { nonNullable: true }),
    });

 
    if (this.editId) {
      const existing = this.store.getById(this.editId);
      if (!existing) {
        this.router.navigateByUrl('/coverage-codes');
        return;
      }

      this.form.patchValue({
        code: existing.code,
        description: existing.description,
        active: existing.active,
      });
    }
  }

  get isEdit(): boolean {
    return !!this.editId;
  }

  onSave(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

 
    this.isSaving.set(true);
 
    setTimeout(() => {
      const value = this.form.getRawValue();

      if (this.editId) {
        this.store.update(this.editId, value);
      } else {
        this.store.add(value);
      }

      this.isSaving.set(false);
      this.router.navigateByUrl('/coverage-codes');
    }, 800);  
  }

  onCancel(): void {
    this.router.navigateByUrl('/coverage-codes');
  }
}
