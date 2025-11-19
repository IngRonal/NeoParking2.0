export interface IncidentI {
  id?: number;
  incident_type: "ticket" | "payment" | "subscription" | "vehicle" | "client";
  ticket_id_subscription?: number;
  ticket_id_individual?: number;
  payment_id?: number;
  subscription_id?: number;
  vehicle_id?: number;
  client_id?: number;
  description: string;
  incident_date: Date;
  status: "pending" | "resolved";
  resolution_comments?: string;
}

export interface IncidentResponseI {
  id?: number;
  incident_type: "ticket" | "payment" | "subscription" | "vehicle" | "client";
  description: string;
  incident_date: Date;
  status: "pending" | "resolved";
  resolution_comments?: string;
}

