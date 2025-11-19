import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { DepositService } from '../../../services/deposit';
import { AbonoI } from '../../../models/deposit';

@Component({
  selector: 'app-create-abono',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    SelectModule,
    ToastModule,
    AutoCompleteModule
  ],
  templateUrl: './create.html',
  styleUrls: ['./create.css'],
  providers: [MessageService]
})
export class Create {
  form: FormGroup;
  loading = false;

  /** Opciones para estado */
  statusOptions = [
    { label: 'Activo', value: 'active' },
    { label: 'Inactivo', value: 'inactive' }
  ];

  /** Opciones para método de pago */
  paymentMethodOptions = [
    { label: 'Efectivo', value: 'efectivo' },
    { label: 'Tarjeta', value: 'tarjeta' },
    { label: 'Transferencia', value: 'transferencia' }
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private abonoService: DepositService,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      subscription_id: [null, Validators.required],
      amount_paid: [0, [Validators.required, Validators.min(1)]],
      payment_method: ['efectivo', Validators.required],
      payment_date: [new Date(), Validators.required],
      status: ['active', Validators.required]
    });
  }

  /** Enviar formulario */
  submit(): void {
    if (this.form.invalid) {
      this.markFormGroupTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'Advertencia',
        detail: 'Por favor complete todos los campos requeridos'
      });
      return;
    }

    this.loading = true;
    const abonoData: AbonoI = this.form.value;

    this.abonoService.createAbono(abonoData).subscribe({
      next: (newAbono) => {
        // 🔹 Actualiza la lista local de abonos inmediatamente
        const currentAbonos = this.abonoService['abonosSubject'].value;
        this.abonoService.updateLocalAbonos([...currentAbonos, newAbono]);

        this.messageService.add({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Abono creado correctamente'
        });

        setTimeout(() => this.router.navigate(['/deposit']), 1000);
      },
      error: (error) => {
        console.error('Error creating abono:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error al crear el abono'
        });
        this.loading = false;
      }
    });
  }

  /** Cancelar */
  cancelar(): void {
    this.router.navigate(['/deposit']);
  }

  /** Marcar formulario como tocado */
  private markFormGroupTouched(): void {
    Object.keys(this.form.controls).forEach(key => {
      this.form.get(key)?.markAsTouched();
    });
  }

  /** Obtener mensaje de error de campo */
  getFieldError(fieldName: string): string {
    const field = this.form.get(fieldName);
    if (field?.errors && field?.touched) {
      if (field.errors['required']) return `${fieldName} es requerido`;
      if (field.errors['min']) return `${fieldName} debe ser mayor a ${field.errors['min'].min}`;
    }
    return '';
  }
}
