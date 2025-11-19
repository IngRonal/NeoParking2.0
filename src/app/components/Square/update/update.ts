import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

import { SquareService } from '../../../services/square';
import { ParkingLotService } from '../../../services/parking';
import { ParkingLotI } from '../../../models/parking';

@Component({
  selector: 'app-update-square',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ButtonModule, InputTextModule, SelectModule, ToastModule],
  templateUrl: './update.html',
  styleUrls: ['./update.css'],
  providers: [MessageService]
})
export class Update implements OnInit {
  form: FormGroup;
  loading: boolean = false;
  squareId: number = 0;

  // Opciones para selects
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
    private route: ActivatedRoute,
    private squareService: SquareService,
    private parkingLotService: ParkingLotService,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      parking_lot_name: ['', Validators.required],
      number: [null, Validators.required],
      plaza_type: ['', Validators.required],
      status: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.squareId = parseInt(id);
      this.loadParkingLots();
      this.loadSquare();
    }
  }

  // Cargar todos los parking lots para el select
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

  // Cargar los datos del square por ID
  loadSquare(): void {
    this.loading = true;
    this.squareService.getSquareById(this.squareId).subscribe({
      next: (square) => {
        this.form.patchValue(square);
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading square:', err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar la plaza' });
        this.loading = false;
      }
    });
  }

  submit(): void {
    if (this.form.valid) {
      this.loading = true;
      const squareData = this.form.value;

      this.squareService.updateSquare(this.squareId, squareData).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Plaza actualizada correctamente' });
          setTimeout(() => this.router.navigate(['/square']), 1000); // Volver a lista
        },
        error: (err) => {
          console.error('Error updating square:', err);
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar la plaza' });
          this.loading = false;
        }
      });
    } else {
      this.markFormGroupTouched();
      this.messageService.add({ severity: 'warn', summary: 'Advertencia', detail: 'Complete todos los campos requeridos' });
    }
  }

  cancelar(): void {
    this.router.navigate(['/square']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.form.controls).forEach(key => this.form.get(key)?.markAsTouched());
  }

  getFieldError(fieldName: string): string {
    const field = this.form.get(fieldName);
    if (field?.errors && field?.touched && field.errors['required']) {
      return `${fieldName} es requerido`;
    }
    return '';
  }
}
