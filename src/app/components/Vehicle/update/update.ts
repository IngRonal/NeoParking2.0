import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { VehicleService } from '../../../services/Vehicle';
import { ClientService } from '../../../services/Client';
import { VehicleI } from '../../../models/Vehicle';
import { ClientI } from '../../../models/Client';

@Component({
  selector: 'app-update-vehicle',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ButtonModule, InputTextModule, Select, ToastModule],
  templateUrl: './update.html',
  styleUrls: ['./update.css'],
  providers: [MessageService]
})
export class Update implements OnInit {
  form: FormGroup;
  loading: boolean = false;
  vehicleId!: number;

  statusOptions = [
    { label: 'Activo', value: 'ACTIVE' },
    { label: 'Inactivo', value: 'INACTIVE' }
  ];

  vehicleTypeOptions = [
    { label: 'Carro', value: 'carro' },
    { label: 'Motocicleta', value: 'motocicleta' }
  ];

  clients: { label: string; value: string }[] = [];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private vehicleService: VehicleService,
    private clientService: ClientService,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      plate: ['', [Validators.required, Validators.minLength(5)]],
      model: ['', [Validators.required, Validators.minLength(2)]],
      brand: ['', [Validators.required, Validators.minLength(2)]],
      vehicle_type: ['carro', Validators.required],
      client_name: ['', Validators.required],
      status: ['ACTIVE', Validators.required]
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.vehicleId = parseInt(id);
      this.loadClientsAndVehicle();
    }
  }

  loadClientsAndVehicle(): void {
    this.loading = true;

    // 🔹 Cargar clientes activos
    this.clientService.getAllClients().subscribe({
      next: (clientsResp) => {
        this.clients = clientsResp
          .filter((c: ClientI) => c.status === 'ACTIVE')
          .map(c => ({ label: c.name, value: c.name }));

        // 🔹 Cargar vehículo
        this.vehicleService.getVehicleById(this.vehicleId).subscribe({
          next: (vehicleResp) => {
            // patchValue directo si el backend devuelve VehicleI
            this.form.patchValue(vehicleResp);
            this.loading = false;
          },
          error: (err) => {
            console.error('Error loading vehicle:', err);
            this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al cargar el vehículo' });
            this.loading = false;
          }
        });
      },
      error: (err) => {
        console.error('Error loading clients:', err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudieron cargar los clientes' });
        this.loading = false;
      }
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.markFormGroupTouched();
      this.messageService.add({ severity: 'warn', summary: 'Advertencia', detail: 'Por favor complete todos los campos requeridos' });
      return;
    }

    this.loading = true;
    const vehicleData: VehicleI = this.form.value;

    this.vehicleService.updateVehicle(this.vehicleId, vehicleData).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Vehículo actualizado correctamente' });
        setTimeout(() => this.router.navigate(['/vehicle']), 1000);
      },
      error: (error) => {
        console.error('Error updating vehicle:', error);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Error al actualizar el vehículo' });
        this.loading = false;
      }
    });
  }

  cancelar(): void {
    this.router.navigate(['/vehicle']);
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
