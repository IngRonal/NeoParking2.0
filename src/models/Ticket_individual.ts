import { DataTypes, Model } from "sequelize";
import { sequelize } from "../database/db";
import { Vehicle } from "./Vehicle";
import { ParkingLot } from "./Parking";
import { Square } from "./Square";
import { Client } from "./Client";  // Importing Client model for relationship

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

export class TicketIndividual extends Model {
  public id!: number;
  public vehicle_plate!: string;
  public parking_lot_name!: string;
  public plaza_number!: number;
  public entry_date!: Date;
  public entry_time!: string;
  public client_name!: string;  // This will be a foreign key to the Client model
  public vehicle_type!: "carro" | "motocicleta";
  public assigned_plaza!: string;
  public status!: "activo" | "salido";

  // Define the many-to-one relationship with Vehicle
  public vehicle!: Vehicle;

  // Define the many-to-one relationship with ParkingLot
  public parkingLot!: ParkingLot;

  // Define the many-to-one relationship with Plaza
  public plaza!: Square;

  // Define the many-to-one relationship with Client
  public client!: Client;
}

TicketIndividual.init(
  {
    vehicle_plate: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: 'vehicles',
        key: 'plate',
      },
    },
    parking_lot_name: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: 'parking_lots',
        key: 'name',
      },
    },
    plaza_number: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'plazas',
        key: 'number',
      },
    },
    entry_date: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    entry_time: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        is: /^(2[0-3]|[01]?[0-9]):([0-5]?[0-9])$/,  // Validates time format (HH:MM)
        
      },
    },
    client_name: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: 'clients',  // Reference to the Client table
        key: 'name',
      },
    },
    vehicle_type: {
      type: DataTypes.ENUM("carro" , "motocicleta"),
      allowNull: false,
    },
    assigned_plaza: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("activo", "salido"),
      defaultValue: "activo",
    },
  },
  {
    sequelize,
    modelName: "TicketIndividual",
    tableName: "ticket_individuals",
    timestamps: false,
  }
);

// Define relationships
TicketIndividual.belongsTo(Vehicle, { foreignKey: 'vehicle_plate', targetKey: 'plate' });
Vehicle.hasMany(TicketIndividual, { foreignKey: 'vehicle_plate', sourceKey: 'plate' });

TicketIndividual.belongsTo(ParkingLot, { foreignKey: 'parking_lot_name', targetKey: 'name' });
ParkingLot.hasMany(TicketIndividual, { foreignKey: 'parking_lot_name', sourceKey: 'name' });

TicketIndividual.belongsTo(Square, { foreignKey: 'plaza_number', targetKey: 'number' });
Square.hasMany(TicketIndividual, { foreignKey: 'plaza_number', sourceKey: 'number' });

// Define the relationship with Client
TicketIndividual.belongsTo(Client, { foreignKey: 'client_name', targetKey: 'name' });
Client.hasMany(TicketIndividual, { foreignKey: 'client_name', sourceKey: 'name' });
