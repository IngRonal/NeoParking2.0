import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { LiquidationService } from '../../../services/liquidation';

@Component({
  selector: 'app-update-liquidation',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule,
    ButtonModule, InputTextModule,
    SelectModule, ToastModule
  ],
  templateUrl: './update.html',
  providers: [MessageService]
})
export class Update implements OnInit {

  form: FormGroup;
  loading = false;
  liquidationId = 0;

  ticketTypeOptions = [
    { label: "Suscripción", value: "subscription" },
    { label: "Individual", value: "individual" }
  ];

  paymentStatusOptions = [
    { label: "Pendiente", value: "pendiente" },
    { label: "Pagado", value: "pago" }
  ];

  paymentMethodOptions = [
    { label: "Tarjeta", value: "tarjeta" },
    { label: "Efectivo", value: "efectivo" },
    { label: "Transferencia", value: "transferencia" }
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private liquidationService: LiquidationService,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      ticket_type: ['', Validators.required],
      ticket_id: ['', Validators.required],
      exit_date: ['', Validators.required],
      exit_time: ['', Validators.required],
      total_to_pay: ['', Validators.required],
      tariff_applied: ['', Validators.required],
      excess_amount: ['', Validators.required],
      amount_paid: ['', Validators.required],
      payment_status: ['', Validators.required],
      payment_method: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get("id");

    if (id) {
      this.liquidationId = parseInt(id);
      this.loadLiquidation();
    }
  }

  loadLiquidation(): void {
    this.loading = true;

    this.liquidationService.getLiquidationById(this.liquidationId).subscribe({
      next: (liq: any) => {

        const ticketId = liq.ticket_type === "subscription"
          ? liq.ticket_id_subscription
          : liq.ticket_id_individual;

        this.form.patchValue({
          ticket_type: liq.ticket_type,
          ticket_id: ticketId,
          exit_date: liq.exit_date?.substring(0, 10),
          exit_time: liq.exit_time,
          total_to_pay: liq.total_to_pay,
          tariff_applied: liq.tariff_applied,
          excess_amount: liq.excess_amount,
          amount_paid: liq.amount_paid,
          payment_status: liq.payment_status,
          payment_method: liq.payment_method
        });

        this.loading = false;
      },
      error: (error) => {
        console.error("Error loading liquidation:", error);
        this.messageService.add({
          severity: "error",
          summary: "Error",
          detail: "Error al cargar la liquidación"
        });
        this.loading = false;
      }
    });
  }

  submit(): void {
    if (this.form.valid) {
      this.loading = true;

      const data = this.form.value;

      this.liquidationService.updateLiquidation(this.liquidationId, data).subscribe({
        next: () => {
          this.messageService.add({
            severity: "success",
            summary: "Éxito",
            detail: "Liquidación actualizada correctamente"
          });

          setTimeout(() => {
            this.router.navigate(['/liquidation']);
          }, 900);
        },
        error: (error) => {
          console.error("Error updating liquidation:", error);
          this.messageService.add({
            severity: "error",
            summary: "Error",
            detail: error?.error?.error || "Error al actualizar la liquidación"
          });
          this.loading = false;
        }
      });

    } else {
      this.markFormGroupTouched();
      this.messageService.add({
        severity: "warn",
        summary: "Advertencia",
        detail: "Complete los campos obligatorios"
      });
    }
  }

  cancelar(): void {
    this.router.navigate(['/liquidation']);
  }

  private markFormGroupTouched(): void {
    Object.keys(this.form.controls).forEach(key => {
      this.form.get(key)?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string {
    const field = this.form.get(fieldName);
    if (field?.errors && field.touched) {
      if (field.errors['required']) return `${fieldName} es requerido`;
    }
    return '';
  }
}
