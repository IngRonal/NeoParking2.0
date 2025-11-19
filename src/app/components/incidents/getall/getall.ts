import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { RouterModule } from '@angular/router';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { ConfirmationService, MessageService } from 'primeng/api';

import { IncidentI } from '../../../models/incidents';
import { IncidentService } from '../../../services/incidents';

@Component({
  selector: 'app-getall-incidents',
  imports: [
    CommonModule,
    TableModule,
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
  
  incidents: IncidentI[] = [];
  loading: boolean = false;

  constructor(
    private incidentService: IncidentService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadIncidents();
  }

  loadIncidents(): void {
    this.loading = true;

    this.incidentService.getAllIncidents().subscribe({
      next: (response: any) => {   // el backend devuelve { incidents: [...] }
        this.incidents = response.incidents;
        this.incidentService.updateLocalIncidents(this.incidents);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading incidents:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudieron cargar los incidentes'
        });
        this.loading = false;
      }
    });
  }

  deleteIncident(incident: IncidentI): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar el incidente ${incident.id}?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (incident.id) {
          this.incidentService.deleteIncident(incident.id).subscribe({
            next: () => {
              this.messageService.add({
                severity: 'success',
                summary: 'Éxito',
                detail: 'Incidente eliminado correctamente'
              });
              this.loadIncidents();
            },
            error: (error) => {
              console.error('Error deleting incident:', error);
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Error al eliminar el incidente'
              });
            }
          });
        }
      }
    });
  }
}
