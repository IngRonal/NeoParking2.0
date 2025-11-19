import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { AccessService } from '../../../services/access';
import { AccessI } from '../../../models/access';

@Component({
  selector: 'app-update-access',
  imports: [CommonModule, ReactiveFormsModule, ButtonModule, InputTextModule, SelectModule, ToastModule],
  templateUrl: './update.html',
  styleUrls: ['./update.css'],
  providers: [MessageService]
})
export class Update implements OnInit {
  form: FormGroup;
  loading: boolean = false;
  accessId: number = 0;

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
    private route: ActivatedRoute,
    private accessService: AccessService,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      ticket_type: ['subscription', Validators.required],
      ticket_id: [null, Validators.required],
      access_type: ['entry', Validators.required],
      date_time: [new Date().toISOString().substring(0,16), Validators.required] // Formato YYYY-MM-DDTHH:mm
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.accessId = parseInt(id);
      this.loadAccess();
    }
  }

  loadAccess(): void {
    this.loading = true;
    this.accessService.getAccessById(this.accessId).subscribe({
      next: (access: any) => {
        // Ajustar el campo ticket_id dependiendo del tipo
        const ticket_id = access.ticket_type === 'subscription' ? access.ticket_id_subscription : access.ticket_id_individual;
        this.form.patchValue({
          ticket_type: access.ticket_type,
          ticket_id,
          access_type: access.access_type,
          date_time: access.date_time.substring(0,16) // Formato compatible con input datetime-local
        });
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading access:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo cargar el acceso'
        });
        this.loading = false;
      }
    });
  }

  submit(): void {
    if (this.form.valid) {
      this.loading = true;
      const accessData = { ...this.form.value };

      this.accessService.updateAccess(this.accessId, accessData).subscribe({
        next: (response) => {
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Acceso actualizado correctamente'
          });
          setTimeout(() => {
            this.router.navigate(['/access']);
          }, 1000);
        },
        error: (error) => {
          console.error('Error updating access:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'No se pudo actualizar el acceso'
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
      return 'Formato no válido';
    }
    return '';
  }
}
