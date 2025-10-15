import { DataTypes, Model } from "sequelize";
import { sequelize } from "../database/db";
import { Vehicle } from "./Vehicle";
import { ParkingLot } from "./Parking";
import { Square } from "./Square";
import { Subscription } from "./Subscription";
import { Client } from "./Client";  // Importing Client model for relationship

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

export class TicketSubscription extends Model {
  public id!: number;
  public vehicle_plate!: string;
  public parking_lot_name!: string;
  public plaza_number!: number;
  public subscription_id!: number;
  public entry_date!: Date;
  public entry_time!: string;
  public client_name!: string;  // This will be a foreign key to the Client model
  public vehicle_type!: "carro" | "motocicleta";
  public assigned_plaza!: string;
  public status!: "pendiente" | "salido";

  // Define the many-to-one relationship with Vehicle
  public vehicle!: Vehicle;

  // Define the many-to-one relationship with ParkingLot
  public parkingLot!: ParkingLot;

  // Define the many-to-one relationship with Plaza
  public plaza!: Square;

  // Define the many-to-one relationship with Subscription
  public subscription!: Subscription;

  // Define the many-to-one relationship with Client
  public client!: Client;
}

TicketSubscription.init(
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
    subscription_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'subscriptions',
        key: 'id',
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
      type: DataTypes.ENUM("pendiente" , "salido"),
      defaultValue: "pendiente",
    },
  },
  {
    sequelize,
    modelName: "TicketSubscription",
    tableName: "ticket_subscriptions",
    timestamps: false,
  }
);

// Define relationships
TicketSubscription.belongsTo(Vehicle, { foreignKey: 'vehicle_plate', targetKey: 'plate' });
Vehicle.hasMany(TicketSubscription, { foreignKey: 'vehicle_plate', sourceKey: 'plate' });

TicketSubscription.belongsTo(ParkingLot, { foreignKey: 'parking_lot_name', targetKey: 'name' });
ParkingLot.hasMany(TicketSubscription, { foreignKey: 'parking_lot_name', sourceKey: 'name' });

TicketSubscription.belongsTo(Square, { foreignKey: 'plaza_number', targetKey: 'number' });
Square.hasMany(TicketSubscription, { foreignKey: 'plaza_number', sourceKey: 'number' });

TicketSubscription.belongsTo(Subscription, { foreignKey: 'subscription_id', targetKey: 'id' });
Subscription.hasMany(TicketSubscription, { foreignKey: 'subscription_id', sourceKey: 'id' });

// Define the relationship with Client
TicketSubscription.belongsTo(Client, { foreignKey: 'client_name', targetKey: 'name' });
Client.hasMany(TicketSubscription, { foreignKey: 'client_name', sourceKey: 'name' });
