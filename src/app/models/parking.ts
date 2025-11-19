// Para el frontend, similar a tu modelo de Client
export interface ParkingLotI {
  id?: number;
  name: string;  
  location: string;  
  total_capacity: number;  
  available_capacity: number;  
  status: "ACTIVE" | "INACTIVE";  
}

// Para la respuesta del backend, normalmente no se envía todo editable (como client_type o password)
export interface ParkingLotResponseI {
  id?: number;
  name: string;
  location: string;
  total_capacity: number;
  available_capacity: number;
  status: "ACTIVE" | "INACTIVE";
}
