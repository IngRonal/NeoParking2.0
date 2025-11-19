import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { IncidentService } from '../../../services/incidents';

@Component({
  selector: 'app-create-incident',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    Select,
    ToastModule
  ],
  templateUrl: './create.html',
  styleUrls: ['./create.css'],
  providers: [MessageService]
})
export class Create {

  form: FormGroup;
  loading: boolean = false;

  incidentTypeOptions = [
    { label: 'Ticket', value: 'ticket' },
    { label: 'Pago', value: 'payment' },
    { label: 'Suscripción', value: 'subscription' },
    { label: 'Vehículo', value: 'vehicle' },
    { label: 'Cliente', value: 'client' },
  ];

  ticketTypeOptions = [
    { label: 'Suscripción', value: 'subscription' },
    { label: 'Individual', value: 'individual' }
  ];

  statusOptions = [
    { label: 'Pendiente', value: 'pending' },
    { label: 'Resuelto', value: 'resolved' }
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private incidentService: IncidentService,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      incident_type: ['', [Validators.required]],
      ticket_type: [''],              // Solo si incident_type === 'ticket'
      ticket_id: [''],                // Id genérico del ticket
      payment_id: [''],
      subscription_id: [''],
      vehicle_id: [''],
      client_id: [''],
      description: ['', [Validators.required, Validators.minLength(5)]],
      incident_date: [new Date(), Validators.required],
      resolution_comments: [''],
      status: ['pending', Validators.required],
    });
  }

  submit(): void {
    if (!this.form.valid) {
      this.markFormGroupTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'Advertencia',
        detail: 'Por favor complete los campos requeridos'
      });
      return;
    }

    this.loading = true;
    const data = this.form.value;

    this.incidentService.createIncident(data).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Incidente registrado correctamente'
        });
        setTimeout(() => {
          this.router.navigate(['/incidents']);
        }, 1000);
      },
      error: (error) => {
        console.error('Error creando incidente:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo crear el incidente'
        });
        this.loading = false;
      }
    });
  }

  cancelar(): void {
    this.router.navigate(['/incidents']);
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
    }
    return '';
  }
}
