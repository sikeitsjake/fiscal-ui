import { computed, Injectable, signal } from '@angular/core';
import { Expense } from '../components/expense-object/expense-object.component';

@Injectable({ providedIn: 'root' })
export class FinanceStateService {
  readonly monthlyIncome = signal(0);
  readonly expenses = signal<Expense[]>([]);
  readonly totalExpenses = computed(() =>
    this.expenses().reduce((total, expense) => total + Number(expense.amount || 0), 0),
  );
  readonly remainingIncome = computed(() => this.monthlyIncome() - this.totalExpenses());

  setMonthlyIncome(value: number): void {
    this.monthlyIncome.set(Number(value) || 0);
  }

  addExpense(expense: Expense): void {
    this.expenses.update((expenses) => [...expenses, expense]);
  }

  updateExpense(index: number, expense: Expense): void {
    this.expenses.update((expenses) =>
      expenses.map((currentExpense, currentIndex) =>
        currentIndex === index ? expense : currentExpense,
      ),
    );
  }

  removeExpense(index: number): void {
    this.expenses.update((expenses) =>
      expenses.filter((_, currentIndex) => currentIndex !== index),
    );
  }
}
