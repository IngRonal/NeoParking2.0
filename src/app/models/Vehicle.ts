export interface VehicleI {
  id?: number;
  plate: string;
  model: string;
  brand: string;
  vehicle_type: "carro" | "motocicleta";
  client_name: string;
  status: "ACTIVE" | "INACTIVE";
}

export interface VehicleResponseI {
  id?: number;
  plate: string;
  model: string;
  brand: string;
  vehicle_type: "carro" | "motocicleta";
  client_name: string;
  status: "ACTIVE" | "INACTIVE";
}
