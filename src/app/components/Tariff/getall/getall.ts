import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { RouterModule } from '@angular/router';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { ConfirmationService, MessageService } from 'primeng/api';
import { TariffService } from '../../../services/Tariff';
import { TariffI } from '../../../models/Tariff';

@Component({
  selector: 'app-getall-tariffs',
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
  tariffs: TariffI[] = [];
  loading: boolean = false;

  constructor(
    private tariffService: TariffService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadTariffs();
  }

  loadTariffs(): void {
    this.loading = true;
    this.tariffService.getAllTariffs().subscribe({
      next: (resp: { tariffs: TariffI[] }) => {
        // El backend devuelve { tariffs: [...] }
        this.tariffs = resp.tariffs;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading tariffs:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error al cargar las tarifas'
        });
        this.loading = false;
      }
    });
  }

  deleteTariff(tariff: TariffI): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar la tarifa ${tariff.id}?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (tariff.id) {
          this.tariffService.deleteTariff(tariff.id).subscribe({
            next: () => {
              this.messageService.add({
                severity: 'success',
                summary: 'Éxito',
                detail: 'Tarifa eliminada correctamente'
              });
              this.loadTariffs(); // recargar lista
            },
            error: (error) => {
              console.error('Error deleting tariff:', error);
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Error al eliminar la tarifa'
              });
            }
          });
        }
      }
    });
  }
}
