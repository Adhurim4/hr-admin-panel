import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { CodeEditorPage } from './code-editor-page';

describe('CodeEditorPage', () => {
  let component: CodeEditorPage;
  let fixture: ComponentFixture<CodeEditorPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CodeEditorPage],
      providers: [provideRouter([])],
    })
    .compileComponents();

    fixture = TestBed.createComponent(CodeEditorPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
