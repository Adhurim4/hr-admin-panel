import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'home',
  },
  {
    path: 'home',
    loadComponent: () =>
      import('./features/home/home-page/home-page')
        .then(m => m.HomePage),
  },

  {
    path: 'coverage-codes',
    loadComponent: () =>
      import('./features/coverage-codes/codes-list-page/codes-list-page')
        .then(m => m.CodesListPage),
  },
  {
    path: 'coverage-codes/new',
    loadComponent: () =>
      import('./features/coverage-codes/code-editor-page/code-editor-page')
        .then(m => m.CodeEditorPage),
  },
  {
    path: 'coverage-codes/:id',
    loadComponent: () =>
      import('./features/coverage-codes/code-editor-page/code-editor-page')
        .then(m => m.CodeEditorPage),
  },

  {
    path: 'medical-plans',
    loadComponent: () =>
      import('./features/medical-plans/plans-list-page/plans-list-page')
        .then(m => m.PlansListPage),
  },
  {
    path: 'medical-plans/new',
    loadComponent: () =>
      import('./features/medical-plans/plan-editor-page/plan-editor-page')
        .then(m => m.PlanEditorPage),
  },
  {
    path: 'medical-plans/:id',
    loadComponent: () =>
      import('./features/medical-plans/plan-editor-page/plan-editor-page')
        .then(m => m.PlanEditorPage),
  },
  {
    path: '**',
    redirectTo: 'home',
  },
];
