export interface PaymentI {
  id?: number;
  subscription_id: number;                 // Foreign key to Subscription
  amount_paid: number;                     // Monto pagado
  payment_method: "tarjeta" | "efectivo" | "transferencia";
  payment_date: Date;                      // Fecha del pago
}


export interface PaymentResponseI {
  id?: number;
  subscription_id: number;
  amount_paid: number;
  payment_method: "tarjeta" | "efectivo" | "transferencia";
  payment_date: Date;
}
