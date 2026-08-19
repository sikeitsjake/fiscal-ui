import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { ChartModule } from 'primeng/chart';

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
  imports: [CommonModule, CardModule, ButtonModule, TableModule, ChartModule],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.css',
})
export class HomeComponent {
  // Signals for financial summary data
  totalBalance = signal<number>(12450.8);
  monthlyIncome = signal<number>(4200.0);
  monthlyExpenses = signal<number>(2150.5);
  savingsGoalProgress = signal<number>(75);

  // Recent transactions mock data
  recentTransactions = signal<Transaction[]>([
    {
      id: 1,
      description: 'Grocery Store',
      category: 'Food',
      amount: 124.5,
      date: '2026-08-18',
      type: 'expense',
    },
    {
      id: 2,
      description: 'Software License',
      category: 'Work',
      amount: 15.0,
      date: '2026-08-17',
      type: 'expense',
    },
    {
      id: 3,
      description: 'Client Deposit',
      category: 'Income',
      amount: 1200.0,
      date: '2026-08-15',
      type: 'income',
    },
    {
      id: 4,
      description: 'Electric Bill',
      category: 'Utilities',
      amount: 85.2,
      date: '2026-08-14',
      type: 'expense',
    },
  ]);

  // Chart configuration for spending overview
  chartData = {
    labels: ['Housing', 'Food', 'Transport', 'Utilities', 'Entertainment'],
    datasets: [
      {
        data: [900, 450, 300, 200, 300],
        backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'],
      },
    ],
  };

  chartOptions = {
    plugins: {
      legend: {
        position: 'bottom' as const,
      },
    },
    responsive: true,
    maintainAspectRatio: false,
  };

  onAddTransaction() {
    // Logic to open modal or navigate to add transaction view
    console.log('Add transaction clicked');
  }
}
