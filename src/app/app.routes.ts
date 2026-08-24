import { Routes } from '@angular/router';
import { HomeComponent } from './components/home-page/home-page.component';
import { ExpensesComponent } from './components/expenses/expenses.component';
import { AnalysisComponent } from './components/analysis-page/analysis.component';
import { LoginComponent } from './components/login-page/login.component';
import { authGuard, returningUserGuard } from './services/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: '', component: HomeComponent, canActivate: [authGuard, returningUserGuard] },
  { path: 'expenses', component: ExpensesComponent, canActivate: [authGuard] },
  { path: 'analysis', component: AnalysisComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: 'login' },
];
