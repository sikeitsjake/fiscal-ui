import { Component, signal, computed, inject } from '@angular/core';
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
export class HomeComponent {
  // Router instance for navigation
  private router = inject(Router);
  readonly financeState = inject(FinanceStateService);

  // Signals for financial summary data
  monthlyPay = this.financeState.monthlyIncome;
  semiMonthlyPay = computed(() => this.monthlyPay() / 2);
  annualProjection = computed(() => this.monthlyPay() * 12);

  clickedTester: boolean = false;

  constructor() {
    void this.financeState.load();
  }

  isBringHomeFilled(): boolean {
    const value = this.monthlyPay();
    return value !== null && value !== undefined && value !== 0 && !Number.isNaN(value);
  }

  onClickContinue(): void {
    this.router.navigate(['/expenses']);
    return;
  }

  async updateMonthlyPay(value: number): Promise<void> {
    await this.financeState.setMonthlyIncome(value);
  }
}
