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
  private loadPromise: Promise<void> | null = null;
  private hasLoaded = false;

  constructor(
    private readonly api: FinanceApiService,
    private readonly auth: AuthService,
  ) {}

  async load(): Promise<void> {
    if (!this.auth.isAuthenticated()) {
      this.monthlyIncome.set(0);
      this.expenses.set([]);
      this.hasLoaded = false;
      return;
    }

    if (this.hasLoaded) {
      return;
    }

    if (this.loadPromise) {
      return this.loadPromise;
    }

    this.loading.set(true);
    this.loadPromise = this.api
      .getFinance()
      .then((finance) => {
        this.monthlyIncome.set(finance.monthlyIncome);
        this.expenses.set(finance.expenses);
        this.hasLoaded = true;
      })
      .finally(() => {
        this.loading.set(false);
        this.loadPromise = null;
      });

    return this.loadPromise;
  }

  updateMonthlyIncome(value: number): void {
    const monthlyIncome = Number(value) || 0;
    this.monthlyIncome.set(monthlyIncome);
  }

  async saveMonthlyIncome(): Promise<void> {
    const monthlyIncome = this.monthlyIncome();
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
