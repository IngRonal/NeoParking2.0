import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TariffService } from '../../../services/Tariff';
import { ParkingLotService } from '../../../services/parking';
import { TariffI } from '../../../models/Tariff';

@Component({
  selector: 'app-create-tariff',
  imports: [CommonModule, ReactiveFormsModule, ButtonModule, InputTextModule, Select, ToastModule],
  templateUrl: './create.html',
  styleUrls: ['./create.css'],
  providers: [MessageService]
})
export class Create implements OnInit {
  form: FormGroup;
  loading: boolean = false;
  tariffTypeOptions = [
    { label: 'Diurna', value: 'diurna' },
    { label: 'Nocturna', value: 'nocturna' }
  ];
  parkingLotOptions: { label: string, value: string }[] = [];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private tariffService: TariffService,
    private parkingLotService: ParkingLotService,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      parking_lot_name: ['', Validators.required],
      time_slot_start: ['', Validators.required],
      time_slot_end: ['', Validators.required],
      tariff_type: ['diurna', Validators.required],
      amount: [0, [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit(): void {
    this.loadParkingLots();
  }

  loadParkingLots(): void {
  this.parkingLotService.getAllParkingLots().subscribe({
    next: (resp: { parkingLots: { id?: number; name: string; location: string; total_capacity: number; available_capacity: number; status: string }[] }) => {
      // Extraemos el array de parkingLots del objeto
      this.parkingLotOptions = resp.parkingLots.map(lot => ({
        label: lot.name,
        value: lot.name
      }));
    },
    error: (err) => {
      console.error('Error loading parking lots:', err);
    }
  });
}

  submit(): void {
    if (this.form.valid) {
      this.loading = true;
      const tariffData: TariffI = this.form.value;

      this.tariffService.createTariff(tariffData).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Tarifa creada correctamente'
          });
          setTimeout(() => this.router.navigate(['/tariff']), 1000);
        },
        error: (err) => {
          console.error('Error creating tariff:', err);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error al crear la tarifa'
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
    this.router.navigate(['/tariff']);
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
