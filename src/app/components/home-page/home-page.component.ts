import { Component, signal, computed, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { ChartModule } from 'primeng/chart';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { FinanceStateService } from '../../services/finance-state.service';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [CommonModule, CardModule, ButtonModule, TableModule, ChartModule, FormsModule],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.css',
})
export class HomeComponent implements OnDestroy {
  // Router instance for navigation
  private router = inject(Router);
  readonly financeState = inject(FinanceStateService);

  // Signals for financial summary data
  monthlyPay = this.financeState.monthlyIncome;
  semiMonthlyPay = computed(() => this.monthlyPay() / 2);
  annualProjection = computed(() => this.monthlyPay() * 12);

  clickedTester: boolean = false;
  private incomeChanged = false;
  private savePromise: Promise<void> | null = null;

  constructor() {
    void this.financeState.load();
  }

  isBringHomeFilled(): boolean {
    const value = this.monthlyPay();
    return value !== null && value !== undefined && value !== 0 && !Number.isNaN(value);
  }

  onClickContinue(): void {
    void this.leaveForExpenses();
  }

  updateMonthlyPay(value: number): void {
    this.incomeChanged = true;
    this.financeState.updateMonthlyIncome(value);
  }

  ngOnDestroy(): void {
    void this.saveIncomeIfChanged();
  }

  private async leaveForExpenses(): Promise<void> {
    await this.saveIncomeIfChanged();
    await this.router.navigate(['/expenses']);
  }

  private saveIncomeIfChanged(): Promise<void> {
    if (!this.incomeChanged) {
      return Promise.resolve();
    }

    if (!this.savePromise) {
      this.savePromise = this.financeState.saveMonthlyIncome().finally(() => {
        this.incomeChanged = false;
        this.savePromise = null;
      });
    }

    return this.savePromise;
  }
}
