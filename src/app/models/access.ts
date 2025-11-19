export interface AccessI {
  id?: number;
  ticket_id_subscription?: number;  // FK para TicketSubscription
  ticket_id_individual?: number;    // FK para TicketIndividual
  ticket_type: "subscription" | "individual"; // Tipo de ticket
  access_type: "entry" | "exit";    // Tipo de acceso
  date_time: Date;                  // Fecha y hora del acceso
}


export interface AccessResponseI {
  id?: number;
  ticket_type: "subscription" | "individual"; // Tipo de ticket
  access_type: "entry" | "exit";             // Tipo de acceso
  date_time: Date;                            // Fecha y hora del acceso
  ticket_id?: number;                         // ID del ticket asociado (puede ser individual o subscription)
}
