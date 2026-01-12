import { Component, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';

import { MedicalPlansStore } from '../data/medical-plans.store';
import { SearchInputComponent } from '../../../shared/ui/search-input/search-input';
import { ConfirmDialogComponent } from '../../../shared/ui/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-plans-list-page',
  standalone: true,
  imports: [CommonModule, MatButtonModule, SearchInputComponent],
  templateUrl: './plans-list-page.html',
  styleUrl: './plans-list-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlansListPage {

  searchTerm = signal('');

  filteredPlans = computed(() => {
    const term = this.searchTerm().toLowerCase();
    if (!term) return this.store.plans();
    
    return this.store.plans().filter(plan =>
      plan.planCode.toLowerCase().includes(term) ||
      plan.planName.toLowerCase().includes(term)
    );
  });

  constructor(
    public store: MedicalPlansStore,
    private router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  onAdd(): void {
    this.router.navigateByUrl('/medical-plans/new');
  }

  onEdit(id: string): void {
    this.router.navigate(['/medical-plans', id]);
  }

  onSearchChange(term: string): void {
    this.searchTerm.set(term);
  }

  onDelete(id: string): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Medical Plan',
        message: 'Are you sure you want to delete this medical plan? This action cannot be undone.'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        const ok = this.store.delete(id);
        
        if (!ok) {
          this.snackBar.open(
            'Cannot delete: this medical plan is assigned to employees.',
            'Close',
            {
              duration: 5000,
              panelClass: ['error-snackbar'],
              horizontalPosition: 'end',
              verticalPosition: 'top'
            }
          );
        } else {
          this.snackBar.open(
            'Medical plan deleted successfully',
            'Close',
            {
              duration: 3000,
              panelClass: ['success-snackbar'],
              horizontalPosition: 'end',
              verticalPosition: 'top'
            }
          );
        }
      }
    });
  }
}

