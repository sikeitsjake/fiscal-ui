import { Component, input, output, signal } from '@angular/core';
import { FormsModule, NgForm, NgModel } from '@angular/forms';
import { Expense } from '../expense-object/expense-object.component';

@Component({
  selector: 'app-add-expense-modal',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './add-expense-modal.component.html',
  styleUrl: './add-expense-modal.component.css',
})
export class AddExpenseModalComponent {
  readonly isSaving = input(false);
  readonly saveError = input<string | null>(null);
  expenseAdded = output<Expense>();
  closed = output<void>();

  draft: Expense = this.createEmptyExpense();
  formSubmitted = false;
  closing = signal(false);

  close(): void {
    if (!this.closing() && !this.isSaving()) {
      this.closing.set(true);
    }
  }

  finishClosing(): void {
    if (this.closing()) {
      this.closed.emit();
    }
  }

  addExpense(form: NgForm): void {
    this.formSubmitted = true;

    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    this.expenseAdded.emit({ ...this.draft });
  }

  showError(control: NgModel): boolean {
    return !!control.invalid && (control.touched || this.formSubmitted);
  }

  private createEmptyExpense(): Expense {
    return {
      name: '',
      company: '',
      amount: 0,
      dueDate: '',
      category: '',
      frequency: 'Monthly',
      paymentMethod: '',
      notes: '',
    };
  }
}
