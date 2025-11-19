import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { RouterModule } from '@angular/router';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ToastModule } from 'primeng/toast';
import { ConfirmationService, MessageService } from 'primeng/api';
import { SquareI } from '../../../models/square';
import { SquareService } from '../../../services/square';

@Component({
  selector: 'app-getall-squares',
  standalone: true,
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
  squares: SquareI[] = [];
  loading: boolean = false;

  constructor(
    private squareService: SquareService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    // 🔹 Cargar lista inicial desde el backend
    this.loadSquares();

    // 🔹 Suscribirse al BehaviorSubject para reflejar cambios automáticos
    this.squareService.squares$.subscribe(squares => {
      this.squares = squares;
    });
  }

  // ======================================
  // 📦 Cargar todos las plazas
  // ======================================
  loadSquares(): void {
    this.loading = true;
    this.squareService.getAllSquares().subscribe({
      next: (response) => {
        this.squares = response.squares;
        this.squareService.updateLocalSquares(this.squares);
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading squares:', error);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'Error al cargar las plazas'
        });
        this.loading = false;
      }
    });
  }

  // ======================================
  // 🗑️ Eliminar plaza (física o lógica)
  // ======================================
  deleteSquare(square: SquareI): void {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar la plaza #${square.number}?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        if (square.id) {
          this.squareService.deleteSquare(square.id).subscribe({
            next: () => {
              this.messageService.add({
                severity: 'success',
                summary: 'Éxito',
                detail: 'Plaza eliminada correctamente'
              });
              this.loadSquares();
            },
            error: (error) => {
              console.error('Error deleting square:', error);
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: 'Error al eliminar la plaza'
              });
            }
          });
        }
      }
    });
  }
}
