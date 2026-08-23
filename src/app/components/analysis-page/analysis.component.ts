import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ChartModule } from 'primeng/chart';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { FinanceStateService } from '../../services/finance-state.service';
import { Expense } from '../expense-object/expense-object.component';

@Component({
  selector: 'app-analysis',
  standalone: true,
  imports: [CommonModule, RouterLink, CardModule, ButtonModule, ChartModule],
  templateUrl: './analysis.component.html',
  styleUrls: ['./analysis.component.css'],
})
export class AnalysisComponent {
  //Router for navigation
  private router = inject(Router);
  private readonly auth = inject(AuthService);
  readonly financeState = inject(FinanceStateService);
  readonly expenses = this.financeState.expenses;
  readonly income = this.financeState.monthlyIncome;
  readonly totalExpenses = this.financeState.totalExpenses;
  readonly remaining = this.financeState.remainingIncome;
  readonly savingsRate = computed(() => {
    const monthlyIncome = this.income();
    return monthlyIncome > 0 ? Math.max(0, this.remaining() / monthlyIncome) : 0;
  });
  readonly largestExpense = computed(() =>
    this.expenses().reduce(
      (largest, expense) => (!largest || expense.amount > largest.amount ? expense : largest),
      null as Expense | null,
    ),
  );
  readonly categoryTotals = computed(() => {
    const totals = new Map<string, number>();
    for (const expense of this.expenses()) {
      const category = expense.category.trim() || 'Other';
      totals.set(category, (totals.get(category) ?? 0) + Number(expense.amount || 0));
    }
    return [...totals.entries()].sort(([, first], [, second]) => second - first);
  });
  readonly categoryChartData = computed(() => ({
    labels: this.categoryTotals().map(([category]) => category),
    datasets: [
      {
        data: this.categoryTotals().map(([, amount]) => amount),
        backgroundColor: ['#34d399', '#fbbf24', '#60a5fa', '#f87171', '#a78bfa', '#fb7185'],
        borderColor: '#0f172a',
        borderWidth: 4,
      },
    ],
  }));
  readonly incomeChartData = computed(() => ({
    labels: ['Committed expenses', 'Available after expenses'],
    datasets: [
      {
        data: [this.totalExpenses(), Math.max(0, this.remaining())],
        backgroundColor: ['#fbbf24', '#34d399'],
        borderColor: '#0f172a',
        borderWidth: 4,
      },
    ],
  }));
  readonly doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: { color: '#cbd5e1', padding: 18, usePointStyle: true },
      },
    },
  };
  readonly barChartData = computed(() => ({
    labels: this.categoryTotals().map(([category]) => category),
    datasets: [
      {
        label: 'Monthly spend',
        data: this.categoryTotals().map(([, amount]) => amount),
        backgroundColor: '#60a5fa',
        borderRadius: 6,
        barThickness: 24,
      },
    ],
  }));
  readonly barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: { ticks: { color: '#94a3b8' }, grid: { display: false } },
      y: {
        beginAtZero: true,
        ticks: { color: '#94a3b8', callback: (value: string | number) => `$${value}` },
        grid: { color: '#1e293b' },
      },
    },
    plugins: { legend: { display: false } },
  };

  constructor() {
    void this.financeState.load();
  }

  formatPercent(value: number): string {
    return `${Math.round(value * 100)}%`;
  }

  async signOut(): Promise<void> {
    try {
      await this.auth.logout();
    } finally {
      await this.router.navigate(['/login']);
    }
  }
}
