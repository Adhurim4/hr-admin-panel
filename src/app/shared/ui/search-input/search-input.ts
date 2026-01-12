import { Component, ChangeDetectionStrategy, output, input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-search-input',
  standalone: true,
  imports: [
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mat-form-field appearance="outline" class="search-field">
      <mat-label>{{ label() }}</mat-label>
      <input 
        matInput 
        [placeholder]="placeholder()" 
        [(ngModel)]="searchValue"
        (ngModelChange)="onSearchChange($event)"
      >
      <mat-icon matPrefix>search</mat-icon>
      
      @if (searchValue) {
        <button 
          mat-icon-button 
          matSuffix 
          (click)="clearSearch()"
          type="button"
          aria-label="Clear search"
        >
          <mat-icon>close</mat-icon>
        </button>
      }
    </mat-form-field>
  `,
  styles: [`
    .search-field {
      width: 100%;
      max-width: 400px;
    }
  `]
})
export class SearchInputComponent {
  label = input<string>('Search');
  placeholder = input<string>('Type to search...');

  searchChange = output<string>();
  
  searchValue = '';
  
  onSearchChange(value: string): void {
    this.searchChange.emit(value);
  }
  
  clearSearch(): void {
    this.searchValue = '';
    this.searchChange.emit('');
  }
}
