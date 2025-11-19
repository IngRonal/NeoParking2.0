import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { InputNumberModule } from 'primeng/inputnumber';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

import { SubscriptionService } from '../../../services/Subscription';
import { ClientService } from '../../../services/Client';
import { VehicleService } from '../../../services/Vehicle';
import { ClientI } from '../../../models/Client';
import { VehicleI } from '../../../models/Vehicle';

@Component({
  selector: 'app-update-subscription',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ButtonModule,
    InputTextModule,
    SelectModule,
    DatePickerModule,
    InputNumberModule,
    AutoCompleteModule,
    ToastModule
  ],
  templateUrl: './update.html',
  styleUrls: ['./update.css'],
  providers: [MessageService]
})
export class Update implements OnInit {
  form: FormGroup;
  loading = false;
  subscriptionId!: number;

  clients: ClientI[] = [];
  clientNames: string[] = []; // ✅ nombres preprocesados para AutoComplete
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
    private route: ActivatedRoute,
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
      vehicle_plate: ['', Validators.required] // temporal para seleccionar placa
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.subscriptionId = parseInt(id);

    this.loadActiveClients();
    if (this.subscriptionId) this.loadSubscription();

    this.form.get('client_name')?.valueChanges.subscribe(clientName => {
      this.loadClientVehicles(clientName);
    });
  }

  /** Cargar suscripción existente */
  loadSubscription(): void {
    this.loading = true;
    this.subscriptionService.getSubscriptionById(this.subscriptionId).subscribe({
      next: (subscription: any) => {
        this.form.patchValue({
          client_name: subscription.client_name,
          subscription_type: subscription.subscription_type.toLowerCase(),
          start_date: new Date(subscription.start_date),
          end_date: new Date(subscription.end_date),
          amount: subscription.amount,
          access_limit: subscription.access_limit,
          status: this.form.value.status.toLowerCase(),

          vehicle_plate: subscription.vehicle_plates?.[0] || ''
        });
        this.loadClientVehicles(subscription.client_name);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error cargando suscripción', error);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar la suscripción' });
        this.loading = false;
      }
    });
  }

  /** Cargar clientes activos */
  loadActiveClients(): void {
    this.clientService.getAllClients().subscribe({
      next: (clients) => {
        this.clients = clients.filter(c => c.status === 'ACTIVE');
        this.clientNames = this.clients.map(c => c.name); // ✅ preprocesado
      },
      error: (error) => console.error('Error cargando clientes', error)
    });
  }

  /** Cargar vehículos del cliente seleccionado */
  loadClientVehicles(clientName: string): void {
    if (!clientName?.trim()) {
      this.clientVehicles = [];
      this.filteredPlates = [];
      this.form.get('vehicle_plate')?.setValue('');
      return;
    }

    this.vehicleService.getVehiclesByClient(clientName.trim()).subscribe({
      next: (vehicles) => {
        this.clientVehicles = vehicles.filter(v => v.status === 'ACTIVE');
        this.filteredPlates = this.clientVehicles.map(v => v.plate.toUpperCase());
      },
      error: (error) => console.error('Error cargando vehículos', error)
    });
  }

  /** Filtrar placas para AutoComplete */
  filterPlates(event: any): void {
    const query = (event?.query || '').toString().toUpperCase();
    this.filteredPlates = this.clientVehicles.map(v => v.plate.toUpperCase()).filter(p => p.includes(query));
  }

  /** Actualizar suscripción */
  submit(): void {
    if (this.form.invalid) {
      this.markFormGroupTouched();
      this.messageService.add({ severity: 'warn', summary: 'Advertencia', detail: 'Complete todos los campos requeridos' });
      return;
    }

    const selectedPlate = (this.form.value.vehicle_plate || '').trim().toUpperCase();
    if (!this.clientVehicles.some(v => v.plate.toUpperCase() === selectedPlate)) {
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'La placa no coincide con ningún vehículo del cliente' });
      return;
    }

    this.loading = true;

    const subscriptionData = {
      client_name: this.form.value.client_name,
      subscription_type: this.form.value.subscription_type.charAt(0).toUpperCase() + this.form.value.subscription_type.slice(1),
      start_date: this.form.value.start_date,
      end_date: this.form.value.end_date,
      amount: this.form.value.amount,
      access_limit: this.form.value.access_limit,
      status: this.form.value.status.toUpperCase(),
      vehicle_plates: [selectedPlate]
    };

    this.subscriptionService.updateSubscription(this.subscriptionId, subscriptionData).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Suscripción actualizada correctamente' });
        setTimeout(() => this.router.navigate(['/subscription']), 1000);
      },
      error: (error) => {
        console.error('Error actualizando suscripción', error);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: error.error?.error || 'No se pudo actualizar' });
        this.loading = false;
      }
    });
  }

  cancelar(): void {
    this.router.navigate(['/subscription']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.form.controls).forEach(key => this.form.get(key)?.markAsTouched());
  }
}
