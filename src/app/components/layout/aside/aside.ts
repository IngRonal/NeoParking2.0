import { Component } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { PanelMenu } from 'primeng/panelmenu';
import { Router } from '@angular/router';

@Component({
  selector: 'app-aside',
  standalone: true,
  imports: [PanelMenu],
  templateUrl: './aside.html',
  styleUrl: './aside.css',
})
export class Aside {
  items: MenuItem[] | undefined;

  constructor(private router: Router) {}

  ngOnInit() {
    this.items = [
      {
        label: 'Sitios',
        icon: 'pi pi-map-marker',
        items: [
          {
            label: 'Plazas',
            icon: 'pi pi-building',
            items: [
              { label: 'Nueva plaza', icon: 'pi pi-plus', routerLink: '/square/new' },
              { label: 'Ver plazas', icon: 'pi pi-eye', routerLink: '/square' },
              { label: 'Modificar plaza', icon: 'pi pi-pencil', routerLink: '/square/edit/:id' }
            ]
          },
          {
            label: 'Parqueaderos',
            icon: 'fas fa-parking',
            items: [
              { label: 'Nuevo parqueadero', icon: 'pi pi-plus', routerLink: '/parking/new' },
              { label: 'Ver parqueaderos', icon: 'pi pi-eye', routerLink: '/parking' },
              { label: 'Modificar parqueadero', icon: 'pi pi-pencil', routerLink: '/parking/edit/:id' }
            ]
          },
          {
            label: 'Tarifas',
            icon: 'pi pi-dollar',
            items: [
              { label: 'Nueva tarifa', icon: 'pi pi-plus', routerLink: '/tariff/new' },
              { label: 'Ver tarifas', icon: 'pi pi-eye', routerLink: '/tariff' },
              { label: 'Modificar tarifa', icon: 'pi pi-pencil', routerLink: '/tariff/edit/:id' }
            ]
          }
        ]
      },
      {
        label: 'Usuarios',
        icon: 'pi pi-user',
        items: [
          {
            label: 'Clientes',
            icon: 'pi pi-users',
            items: [
              { label: 'Nuevo cliente', icon: 'pi pi-plus', routerLink: '/clients/new' },
              { label: 'Ver clientes', icon: 'pi pi-eye', routerLink: '/clients' },
              { label: 'Modificar cliente', icon: 'pi pi-pencil', routerLink: '/clients/edit/:id' }
            ]
          },
          {
            label: 'Vehículos',
            icon: 'fas fa-car-side',
            items: [
              { label: 'Nuevo vehículo', icon: 'pi pi-plus', routerLink: '/vehicle/new' },
              { label: 'Ver vehículos', icon: 'pi pi-eye', routerLink: '/vehicle' },
              { label: 'Modificar vehículo', icon: 'pi pi-pencil', routerLink: '/vehicle/edit/:id' }
            ]
          },
          {
            label: 'Suscripciones',
            icon: 'pi pi-credit-card',
            items: [
              { label: 'Nueva suscripción', icon: 'pi pi-plus', routerLink: '/subscription/new' },
              { label: 'Ver suscripciones', icon: 'pi pi-eye', routerLink: '/subscription' },
              { label: 'Modificar suscripción', icon: 'pi pi-pencil', routerLink: '/subscription/edit/:id' }
            ]
          },
          {
            label: 'Abonos',
            icon: 'pi pi-wallet',
            items: [
              { label: 'Nuevo abono', icon: 'pi pi-plus', routerLink: '/deposit/new' },
              { label: 'Ver abonos', icon: 'pi pi-eye', routerLink: '/deposit' },
              { label: 'Modificar abono', icon: 'pi pi-pencil', routerLink: '/deposit/edit/:id' }
            ]
          }
        ]
      },
      {
        label: 'Tickets',
        icon: 'pi pi-ticket',
        items: [
          {
            label: 'Tickets Individuales',
            icon: 'pi pi-file',
            items: [
              { label: 'Nuevo ticket', icon: 'pi pi-plus', routerLink: '/ticketindividual/new' },
              { label: 'Ver tickets', icon: 'pi pi-eye', routerLink: '/ticketindividual' },
              { label: 'Modificar ticket', icon: 'pi pi-pencil', routerLink: '/ticketindividual/edit/:id' }
            ]
          },
          {
            label: 'Tickets por Suscripción',
            icon: 'pi pi-id-card',
            items: [
              { label: 'Nuevo ticket suscripción', icon: 'pi pi-plus', routerLink: '/ticketsubscription/new' },
              { label: 'Ver tickets suscripción', icon: 'pi pi-eye', routerLink: '/ticketsubscription' },
              { label: 'Modificar ticket suscripción', icon: 'pi pi-pencil', routerLink: '/ticketsubscription/edit/:id' }
            ]
          },
          {
            label: 'Liquidaciones',
            icon: 'pi pi-calculator',
            items: [
              { label: 'Nueva liquidación', icon: 'pi pi-plus', routerLink: '/liquidation/new' },
              { label: 'Ver liquidaciones', icon: 'pi pi-eye', routerLink: '/liquidation' },
              { label: 'Modificar liquidación', icon: 'pi pi-pencil', routerLink: '/liquidation/edit/:id' }
            ]
          },
          {
            label: 'Accesos',
            icon: 'pi pi-sign-in',
            items: [
              { label: 'Nuevo acceso', icon: 'pi pi-plus', routerLink: '/access/new' },
              { label: 'Ver accesos', icon: 'pi pi-eye', routerLink: '/access' },
              { label: 'Modificar acceso', icon: 'pi pi-pencil', routerLink: '/access/edit/:id' }
            ]
          }
        ]
      },
      {
        label: 'Pagos',
        icon: 'pi pi-briefcase',
        items: [
          { label: 'Nuevo pago', icon: 'pi pi-plus', routerLink: '/payments/new' },
          { label: 'Ver pagos', icon: 'pi pi-eye', routerLink: '/payments' },
          { label: 'Modificar pago', icon: 'pi pi-pencil', routerLink: '/payments/edit/:id' }
        ]
      },
      {
        label: 'Incidentes',
        icon: 'pi pi-exclamation-triangle',
        items: [
          { label: 'Nuevo incidente', icon: 'pi pi-plus', routerLink: '/incidents/new' },
          { label: 'Ver incidentes', icon: 'pi pi-eye', routerLink: '/incidents' },
          { label: 'Modificar incidente', icon: 'pi pi-pencil', routerLink: '/incidents/edit/:id' }
        ]
      },
      {
        label: 'Resumen y Reportes',
        icon: 'pi pi-chart-bar'
      }
    ];
  }
}
