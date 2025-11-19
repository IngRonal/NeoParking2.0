export interface AbonoI {
  id?: number;
  subscription_id: number;
  amount_paid: number;
  payment_method: "efectivo" | "tarjeta" | "transferencia";
  payment_date: Date;
  status: "active" | "inactive";
}

export interface AbonoResponseI {
  id?: number;
  subscription_id: number;
  amount_paid: number;
  payment_method: "efectivo" | "tarjeta" | "transferencia";
  payment_date: Date;
  status: "active" | "inactive";
}
