import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { AccessService } from '../../../services/access'; // Servicio Angular que crearemos

@Component({
  selector: 'app-create-access',
  imports: [CommonModule, ReactiveFormsModule, ButtonModule, InputTextModule, SelectModule, ToastModule],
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

  accessTypeOptions = [
    { label: 'Entrada', value: 'entry' },
    { label: 'Salida', value: 'exit' }
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private accessService: AccessService,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      ticket_id_subscription: [null], // solo si es suscripción
      ticket_id_individual: [null],   // solo si es individual
      ticket_type: ['subscription', Validators.required],
      access_type: ['entry', Validators.required],
      date_time: [new Date().toISOString().substring(0,16), Validators.required] // Formato YYYY-MM-DDTHH:mm
    });
  }

 submit(): void {
  if (this.form.valid) {
    this.loading = true;

    const accessData = { ...this.form.value };

    // Limpiar el ID que no corresponde
    if (accessData.ticket_type === 'subscription') {
      delete accessData.ticket_id_individual;
    } else {
      delete accessData.ticket_id_subscription;
    }

    // No fijar access_type: dejamos que el backend decida entry/exit según pago
    delete accessData.access_type;

    this.accessService.createAccess(accessData).subscribe({
      next: (response) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Acceso registrado correctamente'
        });
        setTimeout(() => {
          this.router.navigate(['/access']);
        }, 1000);
      },
      error: (error) => {
        console.error('Error creating access:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error al registrar el acceso'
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
    this.router.navigate(['/access']);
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
      if (field.errors['minlength']) return `${fieldName} debe tener al menos ${field.errors['minlength'].requiredLength} caracteres`;
      if (field.errors['pattern']) return 'Formato no válido';
    }
    return '';
  }
}
