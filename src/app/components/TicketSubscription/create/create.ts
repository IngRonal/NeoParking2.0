import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { AutoCompleteModule } from 'primeng/autocomplete';

import { ClientService } from '../../../services/Client';
import { VehicleService } from '../../../services/Vehicle';
import { ParkingLotService } from '../../../services/parking';
import { SquareService } from '../../../services/square';
import { SubscriptionService } from '../../../services/Subscription';
import { TicketSubscriptionService } from '../../../services/Ticket_Subscription';

import { ClientI } from '../../../models/Client';
import { VehicleI } from '../../../models/Vehicle';
import { ParkingLotI } from '../../../models/parking';
import { SquareI } from '../../../models/square';
import { SubscriptionI } from '../../../models/Subscription';
import { TicketSubscriptionI } from '../../../models/Tickent_Subscription';

@Component({
  selector: 'app-create-ticket-subscription',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ButtonModule, InputTextModule, SelectModule, ToastModule, AutoCompleteModule],
  templateUrl: './create.html',
  styleUrls: ['./create.css'],
  providers: [MessageService]
})
export class Create implements OnInit {
  form: FormGroup;
  loading = false;

  clients: ClientI[] = [];
  clientOptions: { label: string; value: string }[] = [];

  vehicles: VehicleI[] = [];
  vehicleOptions: { label: string; value: string }[] = [];
  filteredPlates: string[] = [];

  parkingLots: ParkingLotI[] = [];
  parkingLotOptions: { label: string; value: string }[] = [];

  plazas: SquareI[] = [];
  plazaOptions: { label: string; value: number }[] = [];

  subscriptions: SubscriptionI[] = [];
  subscriptionOptions: { label: string; value: number }[] = [];

  statusOptions = [
    { label: 'Pendiente', value: 'pendiente' },
    { label: 'Salido', value: 'salido' }
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private clientService: ClientService,
    private vehicleService: VehicleService,
    private parkingLotService: ParkingLotService,
    private squareService: SquareService,
    private subscriptionService: SubscriptionService,
    private ticketService: TicketSubscriptionService,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
  client_name: ['', Validators.required],
  vehicle_plate: ['', Validators.required],
  vehicle_type: ['', Validators.required],
  vehicle_id: [null, Validators.required], // ✅ FK real
  parking_lot_name: ['', Validators.required],
  plaza_number: ['', Validators.required],
  assigned_plaza: ['', Validators.required],
  subscription_id: ['', Validators.required],
  entry_date: ['', Validators.required],
  entry_time: ['', Validators.required],
  status: ['pendiente', Validators.required]
});


  }

  ngOnInit(): void {
    this.loadClients();
    this.loadParkingLots();
    this.loadSubscriptions();

    // Cada vez que cambia el cliente, recargar vehículos
    this.form.get('client_name')?.valueChanges.subscribe(clientName => {
      this.loadVehiclesByClient(clientName);
      this.form.patchValue({ vehicle_plate: '', vehicle_type: '' });
    });

    // Cada vez que cambia el parking, recargar plazas
    this.form.get('parking_lot_name')?.valueChanges.subscribe(parkingLotName => {
      this.loadPlazasByParking(parkingLotName);
      this.form.patchValue({ plaza_number: '', assigned_plaza: '' });
    });

   this.form.get('vehicle_plate')?.valueChanges.subscribe(plate => {
  const vehicle = this.vehicles.find(v => v.plate === plate);
  this.form.patchValue({ 
    vehicle_type: vehicle?.vehicle_type || '',
    vehicle_id: vehicle?.id || null // ✅ FK real
  }, { emitEvent: false });
});


  }

  loadClients(): void {
    this.clientService.getAllClients().subscribe({
      next: clients => {
        this.clients = clients;
        this.clientOptions = this.clients.map(c => ({ label: c.name, value: c.name }));
      },
      error: err => console.error('Error loading clients', err)
    });
  }

  loadVehiclesByClient(clientName: string): void {
    if (!clientName) {
      this.vehicles = [];
      this.vehicleOptions = [];
      this.filteredPlates = [];
      return;
    }

    this.vehicleService.getVehiclesByClient(clientName).subscribe({
      next: vehicles => {
        this.vehicles = vehicles;
        this.vehicleOptions = vehicles.map(v => ({ label: v.plate, value: v.plate }));
        this.filteredPlates = vehicles.map(v => v.plate.toUpperCase());
      },
      error: err => console.error('Error loading vehicles', err)
    });
  }

  loadParkingLots(): void {
    this.parkingLotService.getAllParkingLots().subscribe({
      next: resp => {
        this.parkingLots = resp.parkingLots;
        this.parkingLotOptions = this.parkingLots.map(p => ({ label: p.name, value: p.name }));
      },
      error: err => console.error('Error loading parking lots', err)
    });
  }

  loadPlazasByParking(parkingLotName: string): void {
    if (!parkingLotName) {
      this.plazas = [];
      this.plazaOptions = [];
      return;
    }

    this.squareService.getSquaresByParkingLot(parkingLotName).subscribe({
      next: plazas => {
        this.plazas = plazas;
        this.plazaOptions = plazas.map(p => ({ label: p.number.toString(), value: p.number }));
      },
      error: err => console.error('Error loading plazas', err)
    });
  }

  loadSubscriptions(): void {
  this.subscriptionService.getAllSubscriptions().subscribe({
    next: subs => {
      this.subscriptions = subs;
      this.subscriptionOptions = this.subscriptions.map(s => ({
        label: `#${s.id} - ${s.client_name}`,
        value: s.id!
      }));
    },
    error: err => console.error('Error loading subscriptions', err)
  });
}


  filterPlates(event: any): void {
    const query = (event?.query || '').toUpperCase();
    this.filteredPlates = this.vehicles.map(v => v.plate.toUpperCase()).filter(p => p.includes(query));
  }

  submit(): void {
  if (this.form.invalid) {
    this.markFormGroupTouched();
    this.messageService.add({ severity: 'warn', summary: 'Advertencia', detail: 'Por favor complete todos los campos requeridos' });
    return;
  }

 const ticketData = {
  client_name: this.form.value.client_name,
  vehicle_plate: this.form.value.vehicle_plate, // opcional
  vehicle_id: this.form.value.vehicle_id,       // ✅ FK real
  vehicle_type: this.form.value.vehicle_type,
  parking_lot_name: this.form.value.parking_lot_name,
  plaza_number: this.form.value.plaza_number,
  assigned_plaza: this.form.value.assigned_plaza,
  subscription_id: this.form.value.subscription_id,
  entry_date: this.form.value.entry_date,
  entry_time: this.form.value.entry_time,
  status: this.form.value.status
};


  this.loading = true;

  this.ticketService.createTicket(ticketData).subscribe({
    next: () => {
      this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Ticket de suscripción creado correctamente' });
      setTimeout(() => this.router.navigate(['/ticketsubscription']), 1000);
    },
    error: err => {
      console.error('Error creating subscription ticket', err);
      this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.error || 'Error al crear el ticket' });
      this.loading = false;
    }
  });
}



  cancelar(): void {
    this.router.navigate(['/ticketsubscription']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.form.controls).forEach(key => this.form.get(key)?.markAsTouched());
  }
}
