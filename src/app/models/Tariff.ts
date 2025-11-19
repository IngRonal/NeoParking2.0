export interface TariffI {
  id?: number;
  parking_lot_name: string;
  time_slot_start: string;
  time_slot_end: string;
  tariff_type: "diurna" | "nocturna";
  amount: number;  // Added the 'amount' field for the tariff price
}

export interface TariffResponseI {
  id?: number;
  parking_lot_name: string;
  time_slot_start: string;
  time_slot_end: string;
  tariff_type: "diurna" | "nocturna";
  amount: number;  // Added the 'amount' field for the tariff price
}

