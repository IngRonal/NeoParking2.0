import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TariffService } from '../../../services/Tariff';
import { ParkingLotService } from '../../../services/parking';
import { TariffI } from '../../../models/Tariff';

@Component({
  selector: 'app-update-tariff',
  imports: [CommonModule, ReactiveFormsModule, ButtonModule, InputTextModule, Select, ToastModule],
  templateUrl: './update.html',
  styleUrls: ['./update.css'],
  providers: [MessageService]
})
export class Update implements OnInit {
  form: FormGroup;
  loading: boolean = false;
  tariffId: number = 0;
  parkingLotOptions: { label: string; value: string }[] = [];
  tariffTypeOptions = [
    { label: 'Diurna', value: 'diurna' },
    { label: 'Nocturna', value: 'nocturna' }
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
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
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.tariffId = parseInt(id);
      this.loadTariff();
    }
    this.loadParkingLots();
  }

  loadTariff(): void {
    this.loading = true;
    this.tariffService.getTariffById(this.tariffId).subscribe({
      next: (tariff: TariffI) => {
        this.form.patchValue(tariff);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading tariff:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error al cargar la tarifa'
        });
        this.loading = false;
      }
    });
  }

  loadParkingLots(): void {
    this.parkingLotService.getAllParkingLots().subscribe({
      next: (resp: { parkingLots: { id?: number; name: string }[] }) => {
        this.parkingLotOptions = resp.parkingLots.map(lot => ({
          label: lot.name,
          value: lot.name
        }));
      },
      error: (error) => {
        console.error('Error loading parking lots:', error);
      }
    });
  }

  submit(): void {
    if (this.form.valid) {
      this.loading = true;
      const tariffData: TariffI = this.form.value;

      this.tariffService.updateTariff(this.tariffId, tariffData).subscribe({
        next: (response) => {
          this.messageService.add({
            severity: 'success',
            summary: 'Éxito',
            detail: 'Tarifa actualizada correctamente'
          });
          setTimeout(() => {
            this.router.navigate(['/tariff']);
          }, 1000);
        },
        error: (error) => {
          console.error('Error updating tariff:', error);
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error al actualizar la tarifa'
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
