import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Expense } from '../components/expense-object/expense-object.component';
import { AuthService } from './auth.service';
import { API_BASE_URL } from './api-config';

interface FinanceResponse {
  monthly_income: number;
  expenses: Array<Record<string, unknown>>;
}

@Injectable({ providedIn: 'root' })
export class FinanceApiService {
  constructor(
    private readonly auth: AuthService,
    private readonly router: Router,
  ) {}

  async getFinance(): Promise<{ monthlyIncome: number; expenses: Expense[] }> {
    const response = await this.request<FinanceResponse>('/finance');
    return {
      monthlyIncome: Number(response.monthly_income) || 0,
      expenses: response.expenses.map((expense) => this.fromApiExpense(expense)),
    };
  }

  async saveBudget(monthlyIncome: number): Promise<void> {
    await this.request('/finance/budget', {
      method: 'PUT',
      body: JSON.stringify({ monthly_income: monthlyIncome }),
    });
  }

  async createExpense(expense: Expense): Promise<Expense> {
    const response = await this.request<Record<string, unknown>>('/finance/expenses', {
      method: 'POST',
      body: JSON.stringify(this.toApiExpense(expense)),
    });
    return this.fromApiExpense(response);
  }

  async updateExpense(expense: Expense): Promise<Expense> {
    const response = await this.request<Record<string, unknown>>(
      `/finance/expenses/${this.encodeResourceId(expense.id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(this.toApiExpense(expense)),
      },
    );
    return this.fromApiExpense(response);
  }

  async deleteExpense(id: string): Promise<void> {
    await this.request(`/finance/expenses/${this.encodeResourceId(id)}`, { method: 'DELETE' });
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const token = this.auth.getAccessToken();
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init.headers,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        this.auth.invalidateSession();
        void this.router.navigate(['/login'], {
          queryParams: { returnUrl: this.router.url },
        });
      }
      throw new Error('The request could not be completed.');
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }

  private toApiExpense(expense: Expense): Record<string, unknown> {
    return {
      name: expense.name,
      company: expense.company || null,
      amount: Number(expense.amount) || 0,
      due_date: expense.dueDate,
      category: expense.category,
      frequency: expense.frequency,
      payment_method: expense.paymentMethod || null,
      notes: expense.notes || null,
    };
  }

  private fromApiExpense(expense: Record<string, unknown>): Expense {
    return {
      id: String(expense['id']),
      name: String(expense['name'] ?? ''),
      company: this.optionalString(expense['company']),
      amount: Number(expense['amount']) || 0,
      dueDate: String(expense['due_date'] ?? ''),
      category: String(expense['category'] ?? ''),
      frequency: String(expense['frequency'] ?? ''),
      paymentMethod: this.optionalString(expense['payment_method']),
      notes: this.optionalString(expense['notes']),
    };
  }

  private optionalString(value: unknown): string | undefined {
    return value == null ? undefined : String(value);
  }

  private encodeResourceId(id: string | undefined): string {
    if (!id || id.includes('/') || id.includes('\\')) {
      throw new Error('The expense identifier is invalid.');
    }

    return encodeURIComponent(id);
  }
}
