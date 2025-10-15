import { DataTypes, Model } from "sequelize";
import { sequelize } from "../database/db";

export interface ParkingLotI {
  id?: number;
  name: string;  
  location: string;  
  total_capacity: number;  
  available_capacity: number;  
  status: "ACTIVE" | "INACTIVE";  
}

export class ParkingLot extends Model {
  public id!: number;
  public name!: string;
  public location!: string;
  public total_capacity!: number;
  public available_capacity!: number;
  public status!: "ACTIVE" | "INACTIVE";
}

ParkingLot.init(
  {
    name: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false,
    },
    location: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    total_capacity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        isInt: { msg: "Total capacity must be an integer" }, // Ensures total_capacity is an integer
        min: 1,  // Ensures the total capacity is at least 1
      },
    },
    available_capacity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        isInt: { msg: "Available capacity must be an integer" }, // Ensures available_capacity is an integer
        min: 0,  // Ensures the available capacity is at least 0
      },
    },
    status: {
      type: DataTypes.ENUM("ACTIVE", "INACTIVE"),
      defaultValue: "ACTIVE",
    },
  },
  {
    sequelize,
    modelName: "ParkingLot",
    tableName: "parking_lots",
    timestamps: false,
  }
);
