import { DataTypes, Model } from "sequelize";
import { sequelize } from "../database/db";
import { ParkingLot } from "./Parking";  // Importing ParkingLot model for association

export interface TariffI {
  id?: number;
  parking_lot_name: string;
  time_slot_start: string;
  time_slot_end: string;
  tariff_type: "diurna" | "nocturna";
  amount: number;  // Added the 'amount' field for the tariff price
}

export class Tariff extends Model {
  public id!: number;
  public parking_lot_name!: string;
  public time_slot_start!: string;
  public time_slot_end!: string;
  public tariff_type!: "diurna" | "nocturna";
  public amount!: number;  // Added the 'amount' field for the tariff price
}

Tariff.init(
  {
    parking_lot_name: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: 'parking_lots',
        key: 'name',  // Refers to the 'name' field in ParkingLot
      },
    },
    time_slot_start: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        is: /^(2[0-3]|[01]?[0-9]):([0-5]?[0-9])$/,  // Regular expression to match HH:MM format
      },
    },
    time_slot_end: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        is: /^(2[0-3]|[01]?[0-9]):([0-5]?[0-9])$/,  // Regular expression to match HH:MM format
      },
    },
    tariff_type: {
      type: DataTypes.ENUM("diurna", "nocturna"),
      allowNull: false,
    },
    amount: {  // Added the 'amount' field for the tariff price
      type: DataTypes.FLOAT,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: "Tariff",
    tableName: "tariffs",
    timestamps: false,
  }
);

// Define relationships
Tariff.belongsTo(ParkingLot, { foreignKey: 'parking_lot_name', targetKey: 'name' });  // Foreign key to parking_lots.name
ParkingLot.hasMany(Tariff, { foreignKey: 'parking_lot_name', sourceKey: 'name' });  // One ParkingLot can have many Tariffs
