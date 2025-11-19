import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';  
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { ParkingLotService } from '../../../services/parking';
import { ParkingLotI } from '../../../models/parking';

@Component({
  selector: 'app-update-parking',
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
  loading = false;
  parkingId!: number;

  statusOptions = [
    { label: 'Activo', value: 'ACTIVE' },
    { label: 'Inactivo', value: 'INACTIVE' }
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private parkingLotService: ParkingLotService,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      location: ['', [Validators.required, Validators.minLength(3)]],
      total_capacity: [1, [Validators.required, Validators.min(1)]],
      available_capacity: [0, [Validators.required, Validators.min(0)]],
      status: ['ACTIVE', Validators.required]
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.parkingId = parseInt(id);
      this.loadParkingLot();
    }
  }

  /** Cargar parking desde backend */
  loadParkingLot(): void {
  this.loading = true;
  this.parkingLotService.getParkingLotById(this.parkingId).subscribe({
    next: (response) => {
      this.form.patchValue(response);
      this.loading = false;
    },
    error: (error) => {
      console.error('Error loading parking lot:', error);
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Error al cargar el parking'
      });
      this.loading = false;
    }
  });
}

  /** Actualizar parking */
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

  const parkingData: ParkingLotI = this.form.value; // todos los campos vienen llenos

  this.parkingLotService.updateParkingLot(this.parkingId, parkingData).subscribe({
    next: () => {
      this.messageService.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Parking actualizado correctamente'
      });
      setTimeout(() => this.router.navigate(['/parking']), 1000);
    },
    error: (error) => {
      console.error('Error updating parking lot:', error);
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Error al actualizar el parking'
      });
      this.loading = false;
    }
  });
}

  cancelar(): void {
    this.router.navigate(['/parking']);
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
        return `${fieldName} debe tener al menos ${field.errors['minlength'].requiredLength} caracteres`;
      if (field.errors['min']) return `${fieldName} debe ser mayor o igual a ${field.errors['min'].min}`;
    }
    return '';
  }
}
