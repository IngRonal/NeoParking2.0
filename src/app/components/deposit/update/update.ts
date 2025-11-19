import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { DepositService } from '../../../services/deposit';
import { AbonoI } from '../../../models/deposit';

@Component({
  selector: 'app-update-abono',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    SelectModule,
    ToastModule
  ],
  templateUrl: './update.html',
  styleUrls: ['./update.css'],
  providers: [MessageService]
})
export class Update implements OnInit {
  form: FormGroup;
  loading = false;
  abonoId!: number;

  statusOptions = [
    { label: 'Activo', value: 'active' },
    { label: 'Inactivo', value: 'inactive' }
  ];

  paymentMethodOptions = [
    { label: 'Efectivo', value: 'efectivo' },
    { label: 'Tarjeta', value: 'tarjeta' },
    { label: 'Transferencia', value: 'transferencia' }
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private abonoService: DepositService,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      subscription_id: ['', Validators.required],
      amount_paid: ['', [Validators.required, Validators.min(0)]],
      payment_method: ['efectivo', Validators.required],
      payment_date: ['', Validators.required],
      status: ['active', Validators.required]
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.abonoId = parseInt(id);
      this.loadAbono();
    }
  }

  /** 🔹 Cargar abono desde backend */
  loadAbono(): void {
  this.loading = true;
  this.abonoService.getAbonoById(this.abonoId).subscribe({
    next: (abono: AbonoI) => {

      const paymentDateStr = abono.payment_date
        ? new Date(abono.payment_date).toISOString().substring(0, 10)
        : '';

      this.form.patchValue({
        ...abono,
        payment_date: paymentDateStr
      });

      this.loading = false;
    },
    error: (error) => {
      console.error('Error loading abono:', error);
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Error al cargar el abono'
      });
      this.loading = false;
    }
  });
}


  /** 🔹 Actualizar abono */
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

    // 🔹 Convertimos el string de fecha de nuevo a Date
    const abonoData: AbonoI = {
      ...this.form.value,
      payment_date: new Date(this.form.value.payment_date)
    };

    this.abonoService.updateAbono(this.abonoId, abonoData).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Abono actualizado correctamente'
        });
        setTimeout(() => this.router.navigate(['/deposit']), 1000);
      },
      error: (error) => {
        console.error('Error updating abono:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error al actualizar el abono'
        });
        this.loading = false;
      }
    });
  }

  cancelar(): void {
    this.router.navigate(['/deposit']);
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
      if (field.errors['min']) return `${fieldName} debe ser mayor o igual a ${field.errors['min'].min}`;
    }
    return '';
  }
}
