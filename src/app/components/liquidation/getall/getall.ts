import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { LiquidationResponseI } from '../../../models/liquidation';
import { ButtonModule } from 'primeng/button';
import { RouterModule } from '@angular/router';
import { LiquidationService } from '../../../services/liquidation';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-getall-liquidations',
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

  liquidations: LiquidationResponseI[] = [];
  loading: boolean = false;

  constructor(
    private liquidationService: LiquidationService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadLiquidations();
  }

loadLiquidations(): void {
  this.loading = true;

  this.liquidationService.getAllLiquidations().subscribe({
    next: (response) => {
      // Validación por si el backend devuelve null o undefined
      this.liquidations = response?.liquidations || [];

      // Actualizar estado local
      this.liquidationService.updateLocalLiquidations(this.liquidations);

      this.loading = false;
    },
    error: (error) => {
      console.error('Error loading liquidations:', error);

      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Error al cargar las liquidaciones'
      });

      this.loading = false;
    }
  });
}


  deleteLiquidation(liq: LiquidationResponseI): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar la liquidación ID ${liq.id}?`,
      header: 'Confirmar eliminación física',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (liq.id) {
          this.liquidationService.deleteLiquidation(liq.id).subscribe({
            next: () => {
              this.messageService.add({
                severity: 'success',
                summary: 'Éxito',
                detail: 'Liquidación eliminada físicamente'
              });
              this.loadLiquidations();
            },
            error: (error) => {
              console.error('Error deleting liquidation:', error);
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Error al eliminar la liquidación'
              });
            }
          });
        }
      }
    });
  }

  deleteLiquidationLogic(liq: LiquidationResponseI): void {
    this.confirmationService.confirm({
      message: `¿Desea marcar como eliminada la liquidación ID ${liq.id}?`,
      header: 'Eliminación lógica',
      icon: 'pi pi-info-circle',
      accept: () => {
        if (liq.id) {
          this.liquidationService.deleteLiquidationLogic(liq.id).subscribe({
            next: () => {
              this.messageService.add({
                severity: 'info',
                summary: 'Estado actualizado',
                detail: 'Liquidación marcada como eliminada'
              });
              this.loadLiquidations();
            },
            error: (error) => {
              console.error('Error logical deleting liquidation:', error);
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Error al marcar la liquidación'
              });
            }
          });
        }
      }
    });
  }
}
