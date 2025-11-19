// Modelo que usas en frontend para crear o actualizar tickets
export interface TicketIndividualI {
  id?: number;
  vehicle_plate: string;  
  parking_lot_name: string; 
  plaza_number: number;  
  entry_date: Date;  
  entry_time: string;  
  client_name: string;  
  vehicle_type: "carro" | "motocicleta";  
  assigned_plaza: string;  
  status: "activo" | "salido"; 
}

// Modelo que representa la respuesta del backend
export interface TicketIndividualResponseI {
  id?: number;
  vehicle_plate: string;  
  parking_lot_name: string; 
  plaza_number: number;  
  entry_date: Date;  
  entry_time: string;  
  client_name: string;  
  vehicle_type: "carro" | "motocicleta";  
  assigned_plaza: string;  
  status: "activo" | "salido"; 
}
