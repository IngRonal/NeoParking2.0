import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ParkingLotService } from '../../../services/parking';
import { ParkingLotI } from '../../../models/parking';

@Component({
  selector: 'app-create-parking',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    SelectModule,
    ToastModule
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
    { label: 'Activo', value: 'ACTIVE' },
    { label: 'Inactivo', value: 'INACTIVE' }
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private parkingLotService: ParkingLotService,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      location: ['', [Validators.required, Validators.minLength(3)]],
      total_capacity: [1, [Validators.required, Validators.min(1)]],
      available_capacity: [1, [Validators.required, Validators.min(0)]],
      status: ['ACTIVE', Validators.required]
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
    const parkingData: ParkingLotI = this.form.value;

    this.parkingLotService.createParkingLot(parkingData).subscribe({
      next: (newParking) => {
        // 🔹 Actualiza la lista local de parkings inmediatamente
        const currentParkingLots = this.parkingLotService['parkingLotsSubject'].value;
        this.parkingLotService.updateLocalParkingLots([...currentParkingLots, newParking]);

        this.messageService.add({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Parking creado correctamente'
        });

        // 🔹 Redirigir después de un pequeño delay
        setTimeout(() => this.router.navigate(['/parking']), 1000);
      },
      error: (error) => {
        console.error('Error creating parking lot:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error al crear el parking'
        });
        this.loading = false;
      }
    });
  }

  /** Cancelar */
  cancelar(): void {
    this.router.navigate(['/parking']);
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
      if (field.errors['minlength'])
        return `${fieldName} debe tener al menos ${field.errors['minlength'].requiredLength} caracteres`;
      if (field.errors['min']) return `${fieldName} debe ser mayor o igual a ${field.errors['min'].min}`;
    }
    return '';
  }
}
