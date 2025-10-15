import { DataTypes, Model } from "sequelize";
import { sequelize } from "../database/db";
import { TicketSubscription } from "./Ticket_Subscription";  
import { TicketIndividual } from "./Ticket_individual"; 
import { Tariff } from "./Tariff";  

export interface LiquidationI {
  id?: number;
  ticket_id_subscription?: number;  // Foreign key for TicketSubscription
  ticket_id_individual?: number;    // Foreign key for TicketIndividual
  ticket_type: "subscription" | "individual";  // Define type of ticket (subscription or individual)
  exit_date: Date;  
  exit_time: string;  
  total_to_pay: number; 
  tariff_applied: number;  
  excess_amount: number;  
  amount_paid: number; 
  payment_status: "pago" | "pendiente";  
  payment_method: "tarjeta" | "efectivo" | "transferencia";  
}

export class Liquidation extends Model {
  public id!: number;
  public ticket_id_subscription?: number;  // Foreign key for TicketSubscription
  public ticket_id_individual?: number;    // Foreign key for TicketIndividual
  public ticket_type!: "subscription" | "individual"; // Store which type of ticket is used
  public exit_date!: Date;
  public exit_time!: string;
  public total_to_pay!: number;
  public tariff_applied!: number;
  public excess_amount!: number;
  public amount_paid!: number;
  public payment_status!: "pago" | "pendiente";
  public payment_method!: "tarjeta" | "efectivo" | "transferencia";

  // Define the many-to-one relationship with Ticket (both TicketSubscription and TicketIndividual)
  public ticket_subscription!: TicketSubscription;
  public ticket_individual!: TicketIndividual;
  // Define the many-to-one relationship with Tariff
  public tariff!: Tariff;
}

Liquidation.init(
  {
    ticket_id_subscription: {
      type: DataTypes.INTEGER,
      allowNull: true, // Only one of the ticket types will be used
      references: {
        model: 'ticket_subscriptions',  // Reference to the TicketSubscription table
        key: 'id',
      },
    },
    ticket_id_individual: {
      type: DataTypes.INTEGER,
      allowNull: true, // Only one of the ticket types will be used
      references: {
        model: 'ticket_individuals',  // Reference to the TicketIndividual table
        key: 'id',
      },
    },
    ticket_type: {
      type: DataTypes.ENUM("subscription", "individual"),
      allowNull: false,
    },
    exit_date: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    exit_time: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        is: /^(2[0-3]|[01]?[0-9]):([0-5]?[0-9])$/,  // Validates time format (HH:MM)
      },
    },
    total_to_pay: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    tariff_applied: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'tariffs',
        key: 'id',
      },
    },
    excess_amount: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    amount_paid: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
    payment_status: {
      type: DataTypes.ENUM("pago", "pendiente"),
      defaultValue: "pendiente",
    },
    payment_method: {
      type: DataTypes.ENUM("tarjeta" , "efectivo" , "transferencia"),
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: "Liquidation",
    tableName: "liquidations",
    timestamps: false,
  }
);

// Define relationships
Liquidation.belongsTo(TicketSubscription, { foreignKey: 'ticket_id_subscription', targetKey: 'id' });
TicketSubscription.hasMany(Liquidation, { foreignKey: 'ticket_id_subscription', sourceKey: 'id' });

Liquidation.belongsTo(TicketIndividual, { foreignKey: 'ticket_id_individual', targetKey: 'id' });
TicketIndividual.hasMany(Liquidation, { foreignKey: 'ticket_id_individual', sourceKey: 'id' });

Liquidation.belongsTo(Tariff, { foreignKey: 'tariff_applied', targetKey: 'id' });
Tariff.hasMany(Liquidation, { foreignKey: 'tariff_applied', sourceKey: 'id' });
