import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { PaymentService } from '../../../services/payments';


@Component({
  selector: 'app-payment-update',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    Select,
    DatePickerModule,
    ToastModule
  ],
  templateUrl: './update.html',
  styleUrl: './update.css',
  providers: [MessageService]
})
export class Update implements OnInit {

  form: FormGroup;
  loading: boolean = false;
  paymentId: number = 0;

 paymentMethodOptions = [
  { label: 'Efectivo', value: 'efectivo' },
  { label: 'Tarjeta', value: 'tarjeta' },
  { label: 'Transferencia', value: 'transferencia' }
];


  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private paymentService: PaymentService,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      subscription_id: ['', Validators.required],
      amount_paid: ['', [Validators.required, Validators.min(1000)]],
      payment_method: ['', Validators.required],
      payment_date: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.paymentId = parseInt(id);
      this.loadPayment();
    }
  }

  loadPayment(): void {
    this.loading = true;

    this.paymentService.getPaymentById(this.paymentId).subscribe({
      next: (payment) => {
        // Convertir fecha ISO a Date para DatePicker
        payment.payment_date = new Date(payment.payment_date);

        this.form.patchValue(payment);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading payment:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error al cargar el pago'
        });
        this.loading = false;
      }
    });
  }

  submit(): void {
    if (this.form.valid) {
      this.loading = true;
      const paymentData = this.form.value;

      this.paymentService.updatePayment(this.paymentId, paymentData).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Pago actualizado correctamente'
          });
          setTimeout(() => {
            this.router.navigate(['/payments']);
          }, 1200);
        },
        error: (error) => {
          console.error('Error updating payment:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error al actualizar el pago'
          });
          this.loading = false;
        }
      });
    } else {
      this.markFormGroupTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'Advertencia',
        detail: 'Por favor complete todos los campos requeridos'
      });
    }
  }

  cancelar(): void {
    this.router.navigate(['/payments']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.form.controls).forEach(key => {
      this.form.get(key)?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.form.get(fieldName);
    if (field?.errors && field?.touched) {
      if (field.errors['required']) return `${fieldName} es requerido`;
      if (field.errors['min']) return `Monto mínimo inválido`;
    }
    return '';
  }
}
