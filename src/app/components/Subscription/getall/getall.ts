import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { SubscriptionI } from '../../../models/Subscription';
import { ButtonModule } from 'primeng/button';
import { RouterModule } from '@angular/router';
import { SubscriptionService } from '../../../services/Subscription';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-getall-subscriptions',
  standalone: true,
  imports: [TableModule, CommonModule, ButtonModule, RouterModule, ConfirmDialogModule, ToastModule],
  templateUrl: './getall.html',
  styleUrls: ['./getall.css'],
  encapsulation: ViewEncapsulation.None,
  providers: [ConfirmationService, MessageService]
})
export class Getall implements OnInit {
  subscriptions: SubscriptionI[] = [];
  loading: boolean = false;

  constructor(
    private subscriptionService: SubscriptionService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadSubscriptions();

    // Suscripción al BehaviorSubject para cambios automáticos
    this.subscriptionService.subscriptions$.subscribe(subs => {
      this.subscriptions = subs;
    });
  }

  /** 🔹 Cargar todas las suscripciones */
 loadSubscriptions(): void {
  this.loading = true;
  this.subscriptionService.getAllSubscriptions().subscribe({
    next: (resp: any) => {
      // Aquí accedemos a la propiedad 'subscriptions' que envía el backend
      this.subscriptions = resp.subscriptions || [];
      this.subscriptionService.updateLocalSubscriptions(this.subscriptions);
      this.loading = false;
      console.log('Suscripciones cargadas:', this.subscriptions);
    },
    error: (error) => {
      console.error('Error loading subscriptions:', error);
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Error al cargar las suscripciones'
      });
      this.loading = false;
    }
  });
}

  /** 🔹 Eliminar suscripción física */
  deleteSubscription(subscription: SubscriptionI): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar la suscripción de ${subscription.client_name}?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (subscription.id) {
          this.subscriptionService.deleteSubscription(subscription.id).subscribe({
            next: () => {
              this.messageService.add({
                severity: 'success',
                summary: 'Éxito',
                detail: 'Suscripción eliminada correctamente'
              });
              this.loadSubscriptions();
            },
            error: (error) => {
              console.error('Error deleting subscription:', error);
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Error al eliminar la suscripción'
              });
            }
          });
        }
      }
    });
  }

  /** 🔹 Cancelar suscripción (lógica) */
  cancelSubscription(subscription: SubscriptionI): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de cancelar la suscripción de ${subscription.client_name}?`,
      header: 'Confirmar cancelación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (subscription.id) {
          this.subscriptionService.cancelSubscription(subscription.id).subscribe({
            next: () => {
              this.messageService.add({
                severity: 'success',
                summary: 'Éxito',
                detail: 'Suscripción cancelada correctamente'
              });
              this.loadSubscriptions();
            },
            error: (error) => {
              console.error('Error canceling subscription:', error);
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Error al cancelar la suscripción'
              });
            }
          });
        }
      }
    });
  }
}
