
import { Routes } from '@angular/router';

import { HomeComponent } from './pages/home/home.component';
import { DepartmentWorkspaceComponent } from './pages/department-workspace/department-workspace.component';
import { authGuard } from './guard/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full'
  },
  {
    path: 'home',
    component: HomeComponent
  },
  {
    path: 'department-list',
    component: DepartmentWorkspaceComponent,
    canActivate: [authGuard]
  },
  {
    path: 'department-form',
    redirectTo: 'department-list'
  },
  {
    path: '**',
    redirectTo: 'home'
  }
];
