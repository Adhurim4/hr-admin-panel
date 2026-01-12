import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { signal } from '@angular/core';
import { vi } from 'vitest';
import { of } from 'rxjs';
import { CodesListPage } from './codes-list-page';
import { CoverageCodesStore } from '../data/coverage-codes.store';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';

describe('CodesListPage', () => {
  let component: CodesListPage;
  let fixture: ComponentFixture<CodesListPage>;
  let store: any;
  let router: any;
  let snackBar: any;
  let dialog: any;

  beforeEach(async () => {
    const storeSpy = {
      delete: vi.fn(),
      codes: signal([]),
    };
    const routerSpy = {
      navigateByUrl: vi.fn(),
      navigate: vi.fn(),
    };
    const snackBarSpy = {
      open: vi.fn(),
    };
    const dialogSpy = {
      open: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [CodesListPage],   
      providers: [
        { provide: CoverageCodesStore, useValue: storeSpy },
        { provide: Router, useValue: routerSpy },
        { provide: MatSnackBar, useValue: snackBarSpy },
        { provide: MatDialog, useValue: dialogSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CodesListPage);
    component = fixture.componentInstance;
    store = TestBed.inject(CoverageCodesStore);
    router = TestBed.inject(Router);
    snackBar = TestBed.inject(MatSnackBar);
    dialog = TestBed.inject(MatDialog);
  });

  it('should create component', () => {
    expect(component).toBeTruthy();   
  });

  it('should navigate to add page on onAdd', () => {
    component.onAdd();  
    
    expect(router.navigateByUrl).toHaveBeenCalledWith('/coverage-codes/new');
  });

  it('should open confirmation dialog and delete when confirmed', () => {
 
    const dialogRefMock = {
      afterClosed: vi.fn().mockReturnValue(of(true))
    };
    dialog.open.mockReturnValue(dialogRefMock);
    store.delete.mockReturnValue(true);
    
    component.onDelete('123');
 
    expect(dialog.open).toHaveBeenCalled();
     
    expect(store.delete).toHaveBeenCalledWith('123');
    
    const call = snackBar.open.mock.calls[0];
    expect(call[0]).toBe('Coverage code deleted successfully');
    expect(call[1]).toBe('Close');
    expect(call[2].duration).toBe(3000);
  });

  it('should show error toast when delete fails', () => {
 
    const dialogRefMock = {
      afterClosed: vi.fn().mockReturnValue(of(true))
    };
    dialog.open.mockReturnValue(dialogRefMock);
    store.delete.mockReturnValue(false);   
    
    component.onDelete('123');
    
 
    const call = snackBar.open.mock.calls[0];
    expect(call[0]).toBe('Cannot delete: this coverage code is used by a Medical Plan.');
    expect(call[1]).toBe('Close');
    expect(call[2].duration).toBe(5000);
  });

  it('should not delete when dialog is cancelled', () => {
 
    const dialogRefMock = {
      afterClosed: vi.fn().mockReturnValue(of(false))
    };
    dialog.open.mockReturnValue(dialogRefMock);
    
    component.onDelete('123');
    
 
    expect(dialog.open).toHaveBeenCalled();
 
    expect(store.delete).not.toHaveBeenCalled();
   
    expect(snackBar.open).not.toHaveBeenCalled();
  });

  it('should filter codes based on search term', () => {
 
    store.codes = signal([
      { id: '1', code: 'MED', description: 'Medical', active: true },
      { id: '2', code: 'DENT', description: 'Dental', active: true },
      { id: '3', code: 'VIS', description: 'Vision', active: false }
    ]);
    
 
    expect(component.filteredCodes().length).toBe(3);
 
    component.searchTerm.set('med');
    expect(component.filteredCodes().length).toBe(1);
    expect(component.filteredCodes()[0].code).toBe('MED');
 
    component.searchTerm.set('dental');
    expect(component.filteredCodes().length).toBe(1);
    expect(component.filteredCodes()[0].code).toBe('DENT');
 
    component.searchTerm.set('xyz');
    expect(component.filteredCodes().length).toBe(0);
  });
});