import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchInputComponent } from './search-input';
import { vi } from 'vitest';

describe('SearchInputComponent', () => {
  let component: SearchInputComponent;
  let fixture: ComponentFixture<SearchInputComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SearchInputComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(SearchInputComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should emit search value when user types', () => {
    const searchChangeSpy = vi.fn();
    component.searchChange.subscribe(searchChangeSpy);

    const input = fixture.nativeElement.querySelector('input');
    input.value = 'test search';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(searchChangeSpy).toHaveBeenCalledWith('test search');
  });
});
