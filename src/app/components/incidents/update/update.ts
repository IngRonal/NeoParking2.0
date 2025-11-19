import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { IncidentService } from '../../../services/incidents';
import { IncidentI } from '../../../models/incidents';

@Component({
  selector: 'app-update-incident',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    Select,
    ToastModule
  ],
  templateUrl: './update.html',
  styleUrls: ['./update.css'],
  providers: [MessageService]
})
export class Update implements OnInit {

  form: FormGroup;
  loading: boolean = false;
  incidentId: number = 0;

  incidentTypeOptions = [
    { label: 'Ticket', value: 'ticket' },
    { label: 'Pago', value: 'payment' },
    { label: 'Suscripción', value: 'subscription' },
    { label: 'Vehículo', value: 'vehicle' },
    { label: 'Cliente', value: 'client' },
  ];

  ticketTypeOptions = [
    { label: 'Suscripción', value: 'subscription' },
    { label: 'Individual', value: 'individual' },
  ];

  statusOptions = [
    { label: 'Pendiente', value: 'pending' },
    { label: 'Resuelto', value: 'resolved' },
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private incidentService: IncidentService,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      incident_type: ['', Validators.required],
      ticket_type: [''],
      ticket_id: [''],
      payment_id: [''],
      subscription_id: [''],
      vehicle_id: [''],
      client_id: [''],
      description: ['', [Validators.required, Validators.minLength(5)]],
      incident_date: ['', Validators.required],
      resolution_comments: [''],
      status: ['pending', Validators.required],
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.incidentId = parseInt(id);
      this.loadIncident();
    }
  }

  loadIncident(): void {
    this.loading = true;
    this.incidentService.getIncidentById(this.incidentId).subscribe({
      next: (incident) => {

        // Ajustar valores para mostrar los campos correctos en el formulario
        const patchData: any = {
          incident_type: incident.incident_type,
          description: incident.description,
          incident_date: incident.incident_date,
          resolution_comments: incident.resolution_comments,
          status: incident.status,
        };

        if (incident.incident_type === 'ticket') {
          if (incident.ticket_id_subscription) {
            patchData.ticket_type = 'subscription';
            patchData.ticket_id = incident.ticket_id_subscription;
          } else if (incident.ticket_id_individual) {
            patchData.ticket_type = 'individual';
            patchData.ticket_id = incident.ticket_id_individual;
          }
        }

        if (incident.incident_type === 'payment') patchData.payment_id = incident.payment_id;
        if (incident.incident_type === 'subscription') patchData.subscription_id = incident.subscription_id;
        if (incident.incident_type === 'vehicle') patchData.vehicle_id = incident.vehicle_id;
        if (incident.incident_type === 'client') patchData.client_id = incident.client_id;

        this.form.patchValue(patchData);

        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading incident:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error al cargar el incidente'
        });
        this.loading = false;
      }
    });
  }

  submit(): void {
    if (this.form.valid) {
      this.loading = true;
      const formData = this.form.value;

      this.incidentService.updateIncident(this.incidentId, formData).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Incidente actualizado correctamente'
          });

          setTimeout(() => {
            this.router.navigate(['/incidents']);
          }, 1000);
        },
        error: (error) => {
          console.error('Error updating incident:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error al actualizar el incidente'
          });
          this.loading = false;
        }
      });
    } else {
      this.markFormGroupTouched();
      this.messageService.add({
        severity: 'warn',
        summary: 'Campos incompletos',
        detail: 'Por favor complete todos los campos requeridos'
      });
    }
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
      if (field.errors['minlength'])
        return `${fieldName} debe tener mínimo ${field.errors['minlength'].requiredLength} caracteres`;
      if (field.errors['pattern']) return `Formato inválido`;
    }
    return '';
  }
}
