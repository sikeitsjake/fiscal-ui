import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { Expense, ExpenseObjectComponent } from '../expense-object/expense-object.component';
import { AddExpenseModalComponent } from '../add-expense-modal/add-expense-modal.component';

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
  expenses: Expense[] = [
    {
      name: 'Electricity Bill',
      company: 'Utility Company',
      amount: 100,
      dueDate: '2023-07-15',
      category: 'Utilities',
      frequency: 'Monthly',
      paymentMethod: 'Credit Card',
    },
    {
      name: 'Electricity Bill',
      company: 'Utility Company',
      amount: 100,
      dueDate: '2023-07-15',
      category: 'Utilities',
      frequency: 'Monthly',
      paymentMethod: 'Credit Card',
    },
  ];

  updateExpense(index: number, expense: Expense): void {
    this.expenses = this.expenses.map((currentExpense, currentIndex) =>
      currentIndex === index ? expense : currentExpense,
    );
  }

  removeExpense(index: number): void {
    this.expenses = this.expenses.filter((_, currentIndex) => currentIndex !== index);
  }

  isAddExpenseModalOpen = false;

  openAddExpenseModal(): void {
    this.isAddExpenseModalOpen = true;
  }

  closeAddExpenseModal(): void {
    this.isAddExpenseModalOpen = false;
  }

  addExpense(expense: Expense): void {
    this.expenses = [...this.expenses, expense];
  }

  onClickContinue(): void {}
}
