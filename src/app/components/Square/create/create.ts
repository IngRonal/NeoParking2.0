import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { InputNumberModule } from 'primeng/inputnumber';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

import { SquareService } from '../../../services/square';
import { ParkingLotService } from '../../../services/parking';
import { ParkingLotI } from '../../../models/parking';

@Component({
  selector: 'app-create-square',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    SelectModule,
    InputNumberModule,
    ToastModule
  ],
  templateUrl: './create.html',
  styleUrls: ['./create.css'],
  providers: [MessageService]
})
export class Create implements OnInit {
  form: FormGroup;
  loading = false;

  // Opciones para los selects
  parkingLotOptions: { label: string, value: string }[] = [];
  plazaTypeOptions = [
    { label: 'Compacta', value: 'compacta' },
    { label: 'Grande', value: 'grande' }
  ];
  statusOptions = [
    { label: 'Libre', value: 'libre' },
    { label: 'Ocupada', value: 'ocupada' }
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private squareService: SquareService,
    private parkingLotService: ParkingLotService,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      parking_lot_name: ['', Validators.required],
      number: [null, Validators.required],
      plaza_type: ['', Validators.required],
      status: ['libre', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadParkingLots();
  }

  /** Cargar los parking lots disponibles */
  loadParkingLots(): void {
    this.parkingLotService.getAllParkingLots().subscribe({
      next: (resp) => {
        this.parkingLotOptions = resp.parkingLots.map((pl: ParkingLotI) => ({
          label: pl.name,
          value: pl.name
        }));
      },
      error: (err) => {
        console.error('Error fetching parking lots', err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar los parking lots' });
      }
    });
  }

  /** Enviar formulario */
  submit(): void {
    if (this.form.invalid) {
      this.markFormGroupTouched();
      this.messageService.add({ severity: 'warn', summary: 'Advertencia', detail: 'Complete todos los campos requeridos' });
      return;
    }

    this.loading = true;
    const squareData = this.form.value;

    this.squareService.createSquare(squareData).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Plaza creada correctamente' });
        setTimeout(() => this.router.navigate(['/square']), 1000);
      },
      error: (error) => {
        console.error('Error creating square:', error);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo crear la plaza' });
        this.loading = false;
      }
    });
  }

  cancelar(): void {
    this.router.navigate(['/square']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.form.controls).forEach(key => this.form.get(key)?.markAsTouched());
  }

  getFieldError(fieldName: string): string {
    const field = this.form.get(fieldName);
    if (field?.errors && field?.touched) {
      if (field.errors['required']) return `${fieldName} es requerido`;
    }
    return '';
  }
}
