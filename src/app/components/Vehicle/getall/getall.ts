import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { VehicleI } from '../../../models/Vehicle';
import { ButtonModule } from 'primeng/button';
import { RouterModule } from '@angular/router';
import { VehicleService } from '../../../services/Vehicle';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-vehicle-getall',
  imports: [
    TableModule,
    CommonModule,
    ButtonModule,
    RouterModule,
    ConfirmDialogModule,
    ToastModule
  ],
  templateUrl: './getall.html',
  styleUrl: './getall.css',
  encapsulation: ViewEncapsulation.None,
  providers: [ConfirmationService, MessageService]
})
export class Getall implements OnInit {
  vehicles: VehicleI[] = [];
  loading: boolean = false;

  constructor(
    private vehicleService: VehicleService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    // 🔹 1. Cargar la lista inicial desde el backend
    this.loadVehicles();

    // 🔹 2. Suscribirse al BehaviorSubject para reflejar cambios automáticos
    this.vehicleService.vehicles$.subscribe(vehicles => {
      this.vehicles = vehicles;
    });
  }

  // ======================================
  // 🚗 Cargar todos los vehículos
  // ======================================
  loadVehicles(): void {
  this.loading = true;
  this.vehicleService.getAllVehicles().subscribe({
    next: (response) => {
      this.vehicles = response.vehicles;  // 🔹 corresponde al objeto del backend
      this.vehicleService.updateLocalVehicles(this.vehicles);
      this.loading = false;
    },
    error: (error) => {
      console.error('Error loading vehicles:', error);
      this.loading = false;
    }
  });
}

  // ======================================
  // 🗑️ Eliminar vehículo (física o lógica)
  // ======================================
  deleteVehicle(vehicle: VehicleI): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar el vehículo con placa ${vehicle.plate}?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (vehicle.id) {
          this.vehicleService.deleteVehicle(vehicle.id).subscribe({
            next: () => {
              this.messageService.add({
                severity: 'success',
                summary: 'Éxito',
                detail: 'Vehículo eliminado correctamente'
              });
              this.loadVehicles();
            },
            error: (error) => {
              console.error('Error deleting vehicle:', error);
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Error al eliminar el vehículo'
              });
            }
          });
        }
      }
    });
  }
}
