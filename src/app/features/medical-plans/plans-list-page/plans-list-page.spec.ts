import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlansListPage } from './plans-list-page';

describe('PlansListPage', () => {
  let component: PlansListPage;
  let fixture: ComponentFixture<PlansListPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlansListPage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PlansListPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
