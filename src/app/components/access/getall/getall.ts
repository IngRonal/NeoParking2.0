import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { RouterModule } from '@angular/router';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { ConfirmationService, MessageService } from 'primeng/api';

import { AccessI } from '../../../models/access';
import { AccessService } from '../../../services/access';

@Component({
  selector: 'app-getall-accesses',
  imports: [TableModule, CommonModule, ButtonModule, RouterModule, ConfirmDialogModule, ToastModule],
  templateUrl: './getall.html',
  styleUrls: ['./getall.css'],
  encapsulation: ViewEncapsulation.None,
  providers: [ConfirmationService, MessageService]
})
export class Getall implements OnInit {
  accesses: AccessI[] = [];
  loading: boolean = false;

  constructor(
    private accessService: AccessService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadAccesses();
  }

loadAccesses(): void {
  this.loading = true;

  this.accessService.getAllAccesses().subscribe({
    next: (response) => {
      this.accesses = response.accesses;  // ✔️ CORRECTO
      this.accessService.updateLocalAccesses(this.accesses);
      this.loading = false;
    },
    error: (error) => {
      console.error('Error loading accesses:', error);
      this.messageService.add({
        severity: 'error',
        summary: 'Error',
        detail: 'Error al cargar los accesos'
      });
      this.loading = false;
    }
  });
}


  deleteAccess(access: AccessI): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar este acceso?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (access.id) {
          this.accessService.deleteAccess(access.id).subscribe({
            next: () => {
              this.messageService.add({
                severity: 'success',
                summary: 'Éxito',
                detail: 'Acceso eliminado correctamente'
              });
              this.loadAccesses();
            },
            error: (error) => {
              console.error('Error deleting access:', error);
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Error al eliminar el acceso'
              });
            }
          });
        }
      }
    });
  }
}
