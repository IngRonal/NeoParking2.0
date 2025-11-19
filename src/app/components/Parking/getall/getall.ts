import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { ParkingLotI } from '../../../models/parking';
import { ButtonModule } from 'primeng/button';
import { RouterModule } from '@angular/router';
import { ParkingLotService } from '../../../services/parking';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-getall-parking',
  imports: [
    TableModule,
    CommonModule,
    ButtonModule,
    RouterModule,
    ConfirmDialogModule,
    ToastModule
  ],
  templateUrl: './getall.html',
  styleUrls: ['./getall.css'],
  encapsulation: ViewEncapsulation.None,
  providers: [ConfirmationService, MessageService]
})
export class GetAll implements OnInit {
  parkingLots: ParkingLotI[] = [];
  loading: boolean = false;

  constructor(
    private parkingLotService: ParkingLotService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    // 🔹 1. Cargar la lista inicial desde el backend
    this.loadParkingLots();

    // 🔹 2. Suscribirse al BehaviorSubject para reflejar cambios automáticos
    this.parkingLotService.parkingLots$.subscribe(parkingLots => {
      this.parkingLots = parkingLots;
    });
  }

  // ======================================
  // 📦 Cargar todos los parking lots
  // ======================================
  loadParkingLots(): void {
    this.loading = true;
    this.parkingLotService.getAllParkingLots().subscribe({
      next: (response) => {
        // El backend devuelve { parkingLots: [...] }
        this.parkingLots = response.parkingLots;
        this.parkingLotService.updateLocalParkingLots(this.parkingLots);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading parking lots:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error al cargar los parkings'
        });
        this.loading = false;
      }
    });
  }

  // ======================================
  // 🗑️ Eliminar parking lot (físico o lógico)
  // ======================================
  deleteParkingLot(parkingLot: ParkingLotI): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar el parking ${parkingLot.name}?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (parkingLot.id) {
          this.parkingLotService.deleteParkingLot(parkingLot.id).subscribe({
            next: () => {
              this.messageService.add({
                severity: 'success',
                summary: 'Éxito',
                detail: 'Parking eliminado correctamente'
              });
              this.loadParkingLots();
            },
            error: (error) => {
              console.error('Error deleting parking lot:', error);
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Error al eliminar el parking'
              });
            }
          });
        }
      }
    });
  }

  // ======================================
  // 🗑️ Eliminación lógica
  // ======================================
  deleteParkingLotLogic(parkingLot: ParkingLotI): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar lógicamente el parking ${parkingLot.name}?`,
      header: 'Confirmar eliminación lógica',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (parkingLot.id) {
          this.parkingLotService.deleteParkingLotLogic(parkingLot.id).subscribe({
            next: () => {
              this.messageService.add({
                severity: 'success',
                summary: 'Éxito',
                detail: 'Parking eliminado lógicamente'
              });
              this.loadParkingLots();
            },
            error: (error) => {
              console.error('Error deleting parking lot logically:', error);
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Error al eliminar lógicamente el parking'
              });
            }
          });
        }
      }
    });
  }
}
