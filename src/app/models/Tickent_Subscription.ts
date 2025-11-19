// Modelo principal usado en formularios o para enviar al backend
export interface TicketSubscriptionI {
  id?: number;
  vehicle_plate: string;  
  parking_lot_name: string;  
  plaza_number: number; 
  subscription_id: number; 
  entry_date: Date;  
  entry_time: string;  
  client_name: string; 
  vehicle_type: "carro" | "motocicleta";  
  assigned_plaza: string;  
  status: "pendiente" | "salido";  
}

// Modelo de respuesta del backend (sin algunos campos internos como subscription_id)
export interface TicketSubscriptionResponseI {
  id?: number;
  vehicle_plate: string;
  parking_lot_name: string;
  plaza_number: number;
  entry_date: Date;
  entry_time: string;
  client_name: string;
  vehicle_type: "carro" | "motocicleta";
  assigned_plaza: string;
  status: "pendiente" | "salido";
}
