import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FinanceStateService } from '../../services/finance-state.service';

export interface Expense {
  id?: string;
  name: string;
  company?: string;
  amount: number;
  dueDate: string;
  category: string;
  frequency: string;
  paymentMethod?: string;
  notes?: string;
}

@Component({
  selector: 'app-expense-object',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, DatePipe, FormsModule],
  templateUrl: './expense-object.component.html',
  styleUrl: './expense-object.component.css',
})
export class ExpenseObjectComponent {
  readonly financeState = inject(FinanceStateService);
  expense = input.required<Expense>();
  saved = output<Expense>();
  removed = output<void>();

  editing = signal(false);
  draft: Expense = {
    name: '',
    company: '',
    amount: 0,
    dueDate: '',
    category: '',
    frequency: '',
    paymentMethod: '',
  };

  startEditing(): void {
    this.draft = { ...this.expense() };
    this.editing.set(true);
  }

  cancelEditing(): void {
    this.editing.set(false);
  }

  saveEditing(): void {
    this.saved.emit({ ...this.draft });
    this.editing.set(false);
  }

  removeExpense(): void {
    this.removed.emit();
  }
}
