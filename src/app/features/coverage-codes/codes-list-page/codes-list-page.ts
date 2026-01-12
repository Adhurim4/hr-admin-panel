import { Component, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';

import { CoverageCodesStore } from '../data/coverage-codes.store';
import { ConfirmDialogComponent } from '../../../shared/ui/confirm-dialog/confirm-dialog';
import { SearchInputComponent } from '../../../shared/ui/search-input/search-input';

@Component({
  selector: 'app-codes-list-page',
  standalone: true,
  imports: [
    CommonModule, 
    MatButtonModule, 
    MatIconModule,
    SearchInputComponent
  ],
  templateUrl: './codes-list-page.html',
  styleUrl: './codes-list-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CodesListPage {
 
  searchTerm = signal('');

  filteredCodes = computed(() => {
    const term = this.searchTerm().toLowerCase();
    if (!term) return this.store.codes();
    
    return this.store.codes().filter(code =>
      code.code.toLowerCase().includes(term) ||
      code.description.toLowerCase().includes(term)
    );
  });

  constructor(
    public store: CoverageCodesStore,
    private router: Router,
    private snackBar: MatSnackBar,  
    private dialog: MatDialog         
  ) {}

  onAdd(): void {
    this.router.navigateByUrl('/coverage-codes/new');
  }

  onEdit(id: string): void {
    this.router.navigate(['/coverage-codes', id]);
  }

  onSearchChange(term: string): void {
    this.searchTerm.set(term);
  }

  onDelete(id: string): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Delete Coverage Code',
        message: 'Are you sure you want to delete this coverage code? This action cannot be undone.'
      }
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (confirmed) {
        const ok = this.store.delete(id);
        
        if (!ok) {
          this.snackBar.open(
            'Cannot delete: this coverage code is used by a Medical Plan.',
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
            'Coverage code deleted successfully',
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
