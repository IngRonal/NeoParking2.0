export interface LiquidationI {
  id?: number;
  ticket_id_subscription?: number;
  ticket_id_individual?: number;
  ticket_type: "subscription" | "individual";
  exit_date: Date;
  exit_time: string;
  total_to_pay: number;
  tariff_applied: number;
  excess_amount: number;
  amount_paid: number;
  payment_status: "pago" | "pendiente";
  payment_method: "tarjeta" | "efectivo" | "transferencia";
}

export interface LiquidationResponseI {
  id?: number;
  ticket_type: "subscription" | "individual";
  exit_date: Date;
  exit_time: string;
  total_to_pay: number;
  tariff_applied: number;
  excess_amount: number;
  amount_paid: number;
  payment_status: "pago" | "pendiente";
  payment_method: "tarjeta" | "efectivo" | "transferencia";
}

