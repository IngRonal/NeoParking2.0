import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { InputNumberModule } from 'primeng/inputnumber';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { AutoCompleteModule } from 'primeng/autocomplete';

import { SubscriptionService } from '../../../services/Subscription';
import { SubscriptionI } from '../../../models/Subscription';
import { ClientService } from '../../../services/Client';
import { ClientI } from '../../../models/Client';
import { VehicleService } from '../../../services/Vehicle';
import { VehicleI } from '../../../models/Vehicle';

@Component({
  selector: 'app-create-subscription',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    SelectModule,
    DatePickerModule,
    InputNumberModule,
    ToastModule,
    AutoCompleteModule
  ],
  templateUrl: './create.html',
  styleUrls: ['./create.css'],
  providers: [MessageService]
})
export class Create implements OnInit {
  form: FormGroup;
  loading = false;

  clients: ClientI[] = [];
  clientVehicles: VehicleI[] = [];
  filteredPlates: string[] = [];

  subscriptionTypeOptions = [
    { label: 'Mensual', value: 'mensual' },
    { label: 'Trimestral', value: 'trimestral' },
    { label: 'Anual', value: 'anual' }
  ];

  statusOptions = [
    { label: 'Activo', value: 'activo' },
    { label: 'Cancelado', value: 'cancelado' }
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private subscriptionService: SubscriptionService,
    private clientService: ClientService,
    private vehicleService: VehicleService,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      client_name: ['', Validators.required],
      subscription_type: ['mensual', Validators.required],
      start_date: [null, Validators.required],
      end_date: [null, Validators.required],
      amount: [0, [Validators.required, Validators.min(1)]],
      access_limit: [1, [Validators.required, Validators.min(1)]],
      status: ['activo', Validators.required],
      vehicle_plate: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadActiveClients();

    // Cada vez que cambia el cliente, recarga sus vehículos
    this.form.get('client_name')?.valueChanges.subscribe(clientName => {
      this.loadClientVehicles(clientName);
    });
  }

  /** Cargar clientes activos */
  loadActiveClients(): void {
    this.clientService.getAllClients().subscribe({
      next: (clients) => {
        this.clients = clients.filter(c => c.status === 'ACTIVE');
      },
      error: (error) => console.error('❌ Error loading clients', error)
    });
  }

  /** Cargar vehículos del cliente seleccionado */
  loadClientVehicles(clientName: string): void {
    const normalized = (clientName || '').trim();
    if (!normalized) {
      this.clientVehicles = [];
      this.filteredPlates = [];
      this.form.get('vehicle_plate')?.setValue('');
      return;
    }

    console.log('🔍 Buscando vehículos para:', normalized);

    this.vehicleService.getVehiclesByClient(normalized).subscribe({
      next: (vehicles) => {
        console.log('🚗 Vehículos recibidos:', vehicles);
        this.clientVehicles = vehicles.filter(v => v.status === 'ACTIVE');
        this.filteredPlates = this.clientVehicles.map(v => v.plate.toUpperCase());
        this.form.get('vehicle_plate')?.setValue('');
      },
      error: (error) => console.error('❌ Error loading vehicles', error)
    });
  }

  /** Filtrar placas para AutoComplete */
  filterPlates(event: any): void {
    const query = (event?.query || '').toString().toUpperCase();
    this.filteredPlates = this.clientVehicles
      .map(v => v.plate.toUpperCase())
      .filter(p => p.includes(query));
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

  const selectedPlate = (this.form.value.vehicle_plate || '').trim().toUpperCase();
  const plateExists = this.clientVehicles.some(v => v.plate.toUpperCase() === selectedPlate);

  if (!plateExists) {
    this.messageService.add({
      severity: 'error',
      summary: 'Error',
      detail: 'La placa ingresada no coincide con ningún vehículo del cliente'
    });
    return;
  }

  this.loading = true;

  // 👇 Enviamos exactamente lo que el backend espera
  const subscriptionData = {
    client_name: this.form.value.client_name,
    subscription_type: this.form.value.subscription_type.charAt(0).toUpperCase() + this.form.value.subscription_type.slice(1),
    start_date: this.form.value.start_date,
    end_date: this.form.value.end_date,
    amount: this.form.value.amount,
    access_limit: this.form.value.access_limit,
    status: this.form.value.status.toLowerCase(),
    vehicle_plates: [selectedPlate]
  };

  console.log('🧾 Enviando al backend:', subscriptionData);

  this.subscriptionService.createSubscription(subscriptionData).subscribe({
    next: () => {
      this.messageService.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Suscripción creada correctamente'
      });
      setTimeout(() => this.router.navigate(['/subscription']), 1000);
    },
    error: (error) => {
      console.error('❌ Error creating subscription:', error);
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: error.error?.error || 'Error al crear la suscripción'
      });
      this.loading = false;
    }
  });
}

  cancelar(): void {
    this.router.navigate(['/subscription']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.form.controls).forEach(key =>
      this.form.get(key)?.markAsTouched()
    );
  }
}
