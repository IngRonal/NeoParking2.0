// Modelo para frontend
export interface SquareI {
  id?: number;
  parking_lot_name: string;
  number: number;
  plaza_type: "compacta" | "grande";
  status: "ocupada" | "libre";
}

// Modelo para la respuesta del backend (sin status opcional si quieres mostrar solo los datos)
export interface SquareResponseI {
  id?: number;
  parking_lot_name: string;
  number: number;
  plaza_type: "compacta" | "grande";
  status: "ocupada" | "libre";
}
