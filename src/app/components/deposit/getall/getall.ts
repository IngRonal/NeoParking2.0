import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { RouterModule } from '@angular/router';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { DepositService } from '../../../services/deposit';
import { AbonoI } from '../../../models/deposit';

@Component({
  selector: 'app-getall-abono',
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
export class Getall implements OnInit {
  abonos: AbonoI[] = [];
  loading: boolean = false;

  constructor(
    private abonoService: DepositService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    // 🔹 1. Cargar la lista inicial desde el backend
    this.loadAbonos();

    // 🔹 2. Suscribirse al BehaviorSubject para reflejar cambios automáticos
    this.abonoService.abonos$.subscribe(abonos => {
      this.abonos = abonos;
    });
  }

  // ======================================
  // 📦 Cargar todos los abonos
  // ======================================
  loadAbonos(): void {
    this.loading = true;
    this.abonoService.getAllAbonos().subscribe({
      next: (response) => {
        // El backend devuelve { abonos: [...] }
        this.abonos = response.abonos;
        this.abonoService.updateLocalAbonos(this.abonos);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading abonos:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error al cargar los abonos'
        });
        this.loading = false;
      }
    });
  }

  // ======================================
  // 🗑️ Eliminar abono (física o lógica)
  // ======================================
  deleteAbono(abono: AbonoI, logic: boolean = true): void {
    const message = logic
      ? `¿Está seguro de cancelar el abono ID ${abono.id}?`
      : `¿Está seguro de eliminar físicamente el abono ID ${abono.id}?`;

    this.confirmationService.confirm({
      message,
      header: 'Confirmar acción',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (abono.id) {
          const request$ = logic
            ? this.abonoService.cancelAbono(abono.id)
            : this.abonoService.deleteAbono(abono.id);

          request$.subscribe({
            next: () => {
              this.messageService.add({
                severity: 'success',
                summary: 'Éxito',
                detail: logic ? 'Abono cancelado correctamente' : 'Abono eliminado correctamente'
              });
              this.loadAbonos();
            },
            error: (error) => {
              console.error('Error deleting abono:', error);
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: logic ? 'Error al cancelar el abono' : 'Error al eliminar el abono'
              });
            }
          });
        }
      }
    });
  }
}
