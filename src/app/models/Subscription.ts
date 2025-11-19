
export interface SubscriptionI {
  id?: number;
  client_name: string;
  subscription_type: "mensual" | "anual" | "trimestral";
  start_date: Date;
  end_date: Date;
  amount: number;
  access_limit: number;
  status: "ACTIVO" | "CANCELADO"; 
}


export interface SubscriptionResponseI {
  id?: number;
  client_name: string;
  subscription_type: "mensual" | "anual" | "trimestral";
  start_date: Date;
  end_date: Date;
  amount: number;
  access_limit: number;
  status: "ACTIVO" | "CANCELADO"; 
}
