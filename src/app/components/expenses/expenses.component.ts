import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { Router } from '@angular/router';
import { Expense, ExpenseObjectComponent } from '../expense-object/expense-object.component';
import { AddExpenseModalComponent } from '../add-expense-modal/add-expense-modal.component';
import { FinanceStateService } from '../../services/finance-state.service';

@Component({
  selector: 'app-expenses',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    CardModule,
    ButtonModule,
    ExpenseObjectComponent,
    AddExpenseModalComponent,
  ],
  templateUrl: './expenses.component.html',
  styleUrls: ['./expenses.component.css'],
})
export class ExpensesComponent {
  //Router for navigation
  private router = inject(Router);
  readonly financeState = inject(FinanceStateService);

  isAddExpenseModalOpen = false;

  expenses = this.financeState.expenses;

  constructor() {
    void this.financeState.load();
  }

  async updateExpense(index: number, expense: Expense): Promise<void> {
    await this.financeState.updateExpense(index, expense);
  }

  async removeExpense(index: number): Promise<void> {
    await this.financeState.removeExpense(index);
  }

  openAddExpenseModal(): void {
    this.isAddExpenseModalOpen = true;
    return;
  }

  closeAddExpenseModal(): void {
    this.isAddExpenseModalOpen = false;
    return;
  }

  async addExpense(expense: Expense): Promise<void> {
    await this.financeState.addExpense(expense);
  }

  onClickContinue(): void {
    this.router.navigate(['/analysis']);
    return;
  }
}
