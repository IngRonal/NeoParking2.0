import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { LiquidationService } from '../../../services/liquidation';

@Component({
  selector: 'app-create-liquidation',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    Select,           // <-- IMPORTANTE: usando p-select
    ToastModule
  ],
  templateUrl: './create.html',
  styleUrls: ['./create.css'],
  providers: [MessageService]
})
export class Create {
  form: FormGroup;
  loading: boolean = false;

  ticketTypeOptions = [
    { label: 'Suscripción', value: 'subscription' },
    { label: 'Individual', value: 'individual' }
  ];

  paymentStatusOptions = [
    { label: 'Pago', value: 'pago' },
    { label: 'Pendiente', value: 'pendiente' }
  ];

  paymentMethodOptions = [
    { label: 'Efectivo', value: 'efectivo' },
    { label: 'Tarjeta', value: 'tarjeta' },
    { label: 'Transferencia', value: 'transferencia' }
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private liquidationService: LiquidationService,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      ticket_type: ['', Validators.required],
      ticket_id_subscription: [''],
      ticket_id_individual: [''],
      exit_date: ['', Validators.required],
      exit_time: ['', Validators.required],
      total_to_pay: ['', [Validators.required, Validators.min(0)]],
      tariff_applied: ['', [Validators.required, Validators.min(0)]],
      excess_amount: ['', [Validators.required, Validators.min(0)]],
      amount_paid: ['', [Validators.required, Validators.min(0)]],
      payment_status: ['', Validators.required],
      payment_method: ['', Validators.required]
    });
  }
submit(): void {
  if (this.form.valid) {
    this.loading = true;

    const formValue = this.form.value;

    let ticket_id = null;

    // Seleccionar el ticket ID correcto según el tipo
    if (formValue.ticket_type === 'subscription') {
      ticket_id = formValue.ticket_id_subscription;
    } else if (formValue.ticket_type === 'individual') {
      ticket_id = formValue.ticket_id_individual;
    }

    // Construir el payload EXACTO que tu backend requiere
    const data = {
      ticket_id: ticket_id,
      ticket_type: formValue.ticket_type,
      exit_date: formValue.exit_date,
      exit_time: formValue.exit_time,
      total_to_pay: formValue.total_to_pay,
      tariff_applied: formValue.tariff_applied,
      excess_amount: formValue.excess_amount,
      amount_paid: formValue.amount_paid,
      payment_status: formValue.payment_status,
      payment_method: formValue.payment_method
    };

    console.log("DATA ENVIADA AL BACKEND:", data);

    this.liquidationService.createLiquidation(data).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Liquidación creada correctamente'
        });
        setTimeout(() => {
          this.router.navigate(['/liquidation']);
        }, 800);
      },
      error: (error) => {
        console.error('Error creating liquidation:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: error?.error?.error || 'Error al crear la liquidación'
        });
        this.loading = false;
      }
    });

  } else {
    this.markFormGroupTouched();
    this.messageService.add({
      severity: 'warn',
      summary: 'Advertencia',
      detail: 'Complete los campos obligatorios'
    });
  }
}



  cancelar(): void {
    this.router.navigate(['/liquidation']);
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
      if (field.errors['min']) return `El valor mínimo permitido es 0`;
    }
    return '';
  }

  onTicketTypeChange(type: string) {
  if (type === 'subscription') {
    this.form.patchValue({
      ticket_id_individual: null
    });
  }

  if (type === 'individual') {
    this.form.patchValue({
      ticket_id_subscription: null
    });
  }
}

}
