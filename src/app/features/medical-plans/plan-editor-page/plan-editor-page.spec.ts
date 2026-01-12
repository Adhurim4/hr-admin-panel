import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { PlanEditorPage } from './plan-editor-page';

describe('PlanEditorPage', () => {
  let component: PlanEditorPage;
  let fixture: ComponentFixture<PlanEditorPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlanEditorPage],
      providers: [provideRouter([])],
    })
    .compileComponents();

    fixture = TestBed.createComponent(PlanEditorPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
