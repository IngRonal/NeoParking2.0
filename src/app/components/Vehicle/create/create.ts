import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { VehicleService } from '../../../services/Vehicle';
import { ClientService } from '../../../services/Client';
import { VehicleI } from '../../../models/Vehicle';
import { ClientI } from '../../../models/Client';

@Component({
  selector: 'app-create',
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
export class Create implements OnInit {
  form: FormGroup;
  loading = false;
  clients: { label: string; value: string }[] = [];

  /** Opciones de estado */
  statusOptions = [
    { label: 'Activo', value: 'ACTIVE' },
    { label: 'Inactivo', value: 'INACTIVE' }
  ];

  /** Opciones de tipo de vehículo */
  vehicleTypeOptions = [
    { label: 'Carro', value: 'carro' },
    { label: 'Motocicleta', value: 'motocicleta' }
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private vehicleService: VehicleService,
    private clientService: ClientService,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      plate: ['', [Validators.required, Validators.minLength(5)]],
      model: ['', [Validators.required, Validators.minLength(2)]],
      brand: ['', [Validators.required, Validators.minLength(2)]],
      vehicle_type: ['carro', Validators.required],
      client_name: ['', Validators.required], // 👈 ahora selecciona cliente por ID
      status: ['ACTIVE', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadClients();
  }

  /** Cargar clientes activos del servicio */
  loadClients(): void {
    this.clientService.getAllClients().subscribe({
  next: (clients) => {
    this.clients = clients
      .filter((client: ClientI) => client.status === 'ACTIVE')
      .map((client: ClientI) => ({
        label: client.name,
        value: client.name // string, coincide con client_name
      }));
  },
  error: (error) => {
    console.error('Error cargando clientes:', error);
  }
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
    const vehicleData: VehicleI = this.form.value;

    this.vehicleService.createVehicle(vehicleData).subscribe({
      next: (newVehicle) => {
        const currentVehicles = this.vehicleService['vehiclesSubject'].value;
        this.vehicleService.updateLocalVehicles([...currentVehicles, newVehicle]);

        this.messageService.add({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Vehículo creado correctamente'
        });

        setTimeout(() => this.router.navigate(['/vehicle']), 1000);
      },
      error: (error) => {
        console.error('Error creando vehículo:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error al crear el vehículo'
        });
        this.loading = false;
      }
    });
  }

  /** Cancelar */
  cancelar(): void {
    this.router.navigate(['/vehicle']);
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
    }
    return '';
  }
}
