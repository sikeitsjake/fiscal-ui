import { Routes } from '@angular/router';
import { HomeComponent } from './components/home-page/home-page.component';
import { ExpensesComponent } from './components/expenses/expenses.component';
import { AnalysisComponent } from './components/analysis-page/analysis.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'expenses', component: ExpensesComponent },
  { path: 'analysis', component: AnalysisComponent },
];
