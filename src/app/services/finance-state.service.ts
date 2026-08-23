import { computed, Injectable, signal } from '@angular/core';
import { Expense } from '../components/expense-object/expense-object.component';
import { AuthService } from './auth.service';
import { FinanceApiService } from './finance-api.service';

@Injectable({ providedIn: 'root' })
export class FinanceStateService {
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly monthlyIncome = signal(0);
  readonly expenses = signal<Expense[]>([]);
  readonly totalExpenses = computed(() =>
    this.expenses().reduce((total, expense) => total + Number(expense.amount || 0), 0),
  );
  readonly remainingIncome = computed(() => this.monthlyIncome() - this.totalExpenses());

  constructor(
    private readonly api: FinanceApiService,
    private readonly auth: AuthService,
  ) {}

  async load(): Promise<void> {
    if (!this.auth.isAuthenticated()) {
      this.monthlyIncome.set(0);
      this.expenses.set([]);
      return;
    }

    this.loading.set(true);
    try {
      const finance = await this.api.getFinance();
      this.monthlyIncome.set(finance.monthlyIncome);
      this.expenses.set(finance.expenses);
    } finally {
      this.loading.set(false);
    }
  }

  async setMonthlyIncome(value: number): Promise<void> {
    const monthlyIncome = Number(value) || 0;
    this.monthlyIncome.set(monthlyIncome);
    this.saving.set(true);
    try {
      await this.api.saveBudget(monthlyIncome);
    } finally {
      this.saving.set(false);
    }
  }

  async addExpense(expense: Expense): Promise<void> {
    this.saving.set(true);
    try {
      const savedExpense = await this.api.createExpense(expense);
      this.expenses.update((expenses) => [...expenses, savedExpense]);
    } finally {
      this.saving.set(false);
    }
  }

  async updateExpense(index: number, expense: Expense): Promise<void> {
    if (!expense.id) {
      return;
    }

    this.saving.set(true);
    try {
      const savedExpense = await this.api.updateExpense(expense);
      this.expenses.update((expenses) =>
        expenses.map((currentExpense, currentIndex) =>
          currentIndex === index ? savedExpense : currentExpense,
        ),
      );
    } finally {
      this.saving.set(false);
    }
  }

  async removeExpense(index: number): Promise<void> {
    const expense = this.expenses()[index];
    if (!expense?.id) {
      return;
    }

    this.saving.set(true);
    try {
      await this.api.deleteExpense(expense.id);
      this.expenses.update((expenses) =>
        expenses.filter((_, currentIndex) => currentIndex !== index),
      );
    } finally {
      this.saving.set(false);
    }
  }
}
