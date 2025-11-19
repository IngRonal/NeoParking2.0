import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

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
import { TicketSubscriptionResponseI } from '../../../models/Tickent_Subscription';

@Component({
  selector: 'app-update-ticket-subscription',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ButtonModule, InputTextModule, SelectModule, ToastModule],
  templateUrl: './update.html',
  styleUrls: ['./update.css'],
  providers: [MessageService]
})
export class Update implements OnInit {
  form: FormGroup;
  loading = false;
  ticketId!: number;

  clients: ClientI[] = [];
  clientOptions: { label: string; value: string }[] = [];

  vehicles: VehicleI[] = [];
  vehicleOptions: { label: string; value: string }[] = [];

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
    private route: ActivatedRoute,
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
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.ticketId = parseInt(id);

    this.loadClients();
    this.loadParkingLots();
    this.loadSubscriptions();
    this.loadTicket();

    this.form.get('client_name')?.valueChanges.subscribe(clientName => {
      this.loadVehiclesByClient(clientName);
      this.form.patchValue({ vehicle_plate: '', vehicle_type: '', subscription_id: '' });
    });

    this.form.get('parking_lot_name')?.valueChanges.subscribe(parkingLotName => {
      this.loadPlazasByParking(parkingLotName);
      this.form.patchValue({ plaza_number: '', assigned_plaza: '' });
    });

    this.form.get('vehicle_plate')?.valueChanges.subscribe(plate => {
      const vehicle = this.vehicles.find(v => v.plate === plate);
      this.form.patchValue({ vehicle_type: vehicle?.vehicle_type || '' });

      // Filtrar suscripciones del cliente
      const filteredSubs = this.subscriptions.filter(s => s.client_name === this.form.value.client_name);
      this.subscriptionOptions = filteredSubs.map(s => ({ label: `#${s.id} - ${s.client_name}`, value: s.id! }));

      // Limpiar si la suscripción seleccionada ya no aplica
      if (!filteredSubs.some(s => s.id === this.form.value.subscription_id)) {
        this.form.patchValue({ subscription_id: '' });
      }
    });
  }

  loadTicket(): void {
  this.loading = true;
  this.ticketService.getTicketById(this.ticketId).subscribe({
    next: (ticket: any) => {
      this.form.patchValue({
        client_name: ticket.client_name,
        vehicle_plate: ticket.vehicle_plate,
        vehicle_type: ticket.vehicle_type,
        parking_lot_name: ticket.parking_lot_name,
        plaza_number: ticket.plaza_number,
        assigned_plaza: ticket.assigned_plaza,
        subscription_id: ticket.subscription_id,
        entry_date: ticket.entry_date,
        entry_time: ticket.entry_time,
        status: ticket.status
      });
      this.loading = false; // 🔹 siempre desactivar al terminar
    },
    error: err => {
      console.error('Error loading ticket:', err);
      this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar el ticket' });
      this.loading = false;
    }
  });
}


  loadClients(): void {
    this.clientService.getAllClients().subscribe({
      next: clients => {
        this.clients = clients.filter(c => c.client_type === 'corporate');
        this.clientOptions = this.clients.map(c => ({ label: c.name, value: c.name }));
      },
      error: err => console.error('Error loading clients', err)
    });
  }

  loadVehiclesByClient(clientName: string): void {
    if (!clientName) {
      this.vehicles = [];
      this.vehicleOptions = [];
      return;
    }
    this.vehicleService.getVehiclesByClient(clientName).subscribe({
      next: vehicles => {
        this.vehicles = vehicles;
        this.vehicleOptions = vehicles.map(v => ({ label: v.plate, value: v.plate }));
      },
      error: err => console.error('Error loading vehicles', err)
    });
  }

  loadParkingLots(): void {
    this.parkingLotService.getAllParkingLots().subscribe({
      next: resp => {
        this.parkingLots = resp.parkingLots;
        this.parkingLotOptions = resp.parkingLots.map(p => ({ label: p.name, value: p.name }));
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
        this.subscriptionOptions = subs.map(s => ({ label: `#${s.id} - ${s.client_name}`, value: s.id! }));
      },
      error: err => console.error('Error loading subscriptions', err)
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.markFormGroupTouched();
      this.messageService.add({ severity: 'warn', summary: 'Advertencia', detail: 'Por favor complete todos los campos requeridos' });
      return;
    }

    this.loading = true;
    this.ticketService.updateTicket(this.ticketId, this.form.value).subscribe({
      next: () => {
  this.loading = false; // <--- 🔹 importante
  this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Ticket actualizado correctamente' });
  setTimeout(() => this.router.navigate(['/ticketsubscription']), 1000);
},
      error: err => {
        console.error('Error updating ticket:', err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: err.error?.error || 'Error al actualizar el ticket' });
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
