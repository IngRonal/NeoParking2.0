import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { RouterModule } from '@angular/router';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { ConfirmationService, MessageService } from 'primeng/api';
import { TicketSubscriptionService } from '../../../services/Ticket_Subscription';
import { TicketSubscriptionI } from '../../../models/Tickent_Subscription';

@Component({
  selector: 'app-getall-subscription-tickets',
  imports: [TableModule, CommonModule, ButtonModule, RouterModule, ConfirmDialogModule, ToastModule],
  templateUrl: './getall.html',
  styleUrls: ['./getall.css'],
  encapsulation: ViewEncapsulation.None,
  providers: [ConfirmationService, MessageService]
})
export class Getall implements OnInit {
  tickets: TicketSubscriptionI[] = [];
  loading: boolean = false;

  constructor(
    private ticketService: TicketSubscriptionService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadTickets();
  }

  /** 🔹 Cargar todos los tickets de suscripción */
  loadTickets(): void {
  this.loading = true;
  this.ticketService.getAllTickets().subscribe({
    next: (response) => {
      // Si el backend devuelve { tickets: [...] }
      this.tickets = response.tickets || [];
      this.ticketService.updateLocalTickets(this.tickets);
      this.loading = false;
    },
    error: (error) => {
      console.error('Error loading subscription tickets:', error);
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Error al cargar los tickets de suscripción'
      });
      this.loading = false;
    }
  });
}


  /** 🔹 Eliminar ticket permanentemente */
  deleteTicket(ticket: TicketSubscriptionI): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar el ticket ${ticket.id}?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (ticket.id) {
          this.ticketService.deleteTicket(ticket.id).subscribe({
            next: () => {
              this.messageService.add({
                severity: 'success',
                summary: 'Éxito',
                detail: 'Ticket eliminado correctamente'
              });
              this.loadTickets();
            },
            error: (error) => {
              console.error('Error deleting subscription ticket:', error);
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Error al eliminar el ticket'
              });
            }
          });
        }
      }
    });
  }

  /** 🔹 Marcar ticket como salido (eliminación lógica) */
  markTicketAsLeft(ticket: TicketSubscriptionI): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de marcar como salido el ticket ${ticket.id}?`,
      header: 'Confirmar acción',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (ticket.id) {
          this.ticketService.markTicketAsLeft(ticket.id).subscribe({
            next: () => {
              this.messageService.add({
                severity: 'success',
                summary: 'Éxito',
                detail: 'Ticket marcado como salido'
              });
              this.loadTickets();
            },
            error: (error) => {
              console.error('Error marking subscription ticket as left:', error);
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Error al marcar el ticket como salido'
              });
            }
          });
        }
      }
    });
  }
}
