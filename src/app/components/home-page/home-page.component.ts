import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { ChartModule } from 'primeng/chart';
import { FormsModule } from '@angular/forms';

interface Transaction {
  id: number;
  description: string;
  category: string;
  amount: number;
  date: string;
  type: 'income' | 'expense';
}

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [CommonModule, CardModule, ButtonModule, TableModule, ChartModule, FormsModule],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.css',
})
export class HomeComponent {
  // Signals for financial summary data
  monthlyPay = signal<number>(0);
  semiMonthlyPay = computed(() => this.monthlyPay() / 2);
  annualProjection = computed(() => this.monthlyPay() * 12);

  clickedTester: boolean = false;

  isBringHomeFilled(): boolean {
    const value = this.monthlyPay();
    return value !== null && value !== undefined && value !== 0 && !Number.isNaN(value);
  }

  onClickContinue(): void {
    this.clickedTester = !this.clickedTester;
    return;
  }
}
