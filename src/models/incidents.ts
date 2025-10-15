import { DataTypes, Model } from "sequelize";
import { sequelize } from "../database/db";
import { TicketSubscription } from "./Ticket_Subscription";  // Ticket de suscripción
import { TicketIndividual } from "./Ticket_individual";  // Ticket individual
import { Payment } from "./Payments";  // Pago
import { Subscription } from "./Subscription";  // Suscripción
import { Vehicle } from "./Vehicle";  // Vehículo
import { Client } from "./Client";  // Cliente

export interface IncidentI {
  id?: number;
  incident_type: "ticket" | "payment" | "subscription" | "vehicle" | "client";
  ticket_id_subscription?: number;  // Foreign key for TicketSubscription
  ticket_id_individual?: number;    // Foreign key for TicketIndividual
  payment_id?: number;
  subscription_id?: number;
  vehicle_id?: number;
  client_id?: number;
  description: string;
  incident_date: Date;
  status: "pending" | "resolved";
  resolution_comments?: string;
}

export class Incident extends Model {
  public id!: number;
  public incident_type!: "ticket" | "payment" | "subscription" | "vehicle" | "client";
  public ticket_id_subscription?: number;
  public ticket_id_individual?: number;
  public payment_id?: number;
  public subscription_id?: number;
  public vehicle_id?: number;
  public client_id?: number;
  public description!: string;
  public incident_date!: Date;
  public status!: "pending" | "resolved";
  public resolution_comments?: string;

  // Relationships
  public ticket_subscription?: TicketSubscription;
  public ticket_individual?: TicketIndividual;
  public payment?: Payment;
  public subscription?: Subscription;
  public vehicle?: Vehicle;
  public client?: Client;
}

Incident.init(
  {
    incident_type: {
      type: DataTypes.ENUM("ticket", "payment", "subscription", "vehicle", "client"),
      allowNull: false,
    },
    ticket_id_subscription: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'ticket_subscriptions',
        key: 'id',
      },
    },
    ticket_id_individual: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'ticket_individuals',
        key: 'id',
      },
    },
    payment_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'payments',
        key: 'id',
      },
    },
    subscription_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'subscriptions',
        key: 'id',
      },
    },
    vehicle_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'vehicles',
        key: 'id',
      },
    },
    client_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'clients',
        key: 'id',
      },
    },
    description: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    incident_date: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("pending", "resolved"),
      defaultValue: "pending",
    },
    resolution_comments: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: "Incident",
    tableName: "incidents",
    timestamps: false,
  }
);

// Relationships
Incident.belongsTo(TicketSubscription, { foreignKey: 'ticket_id_subscription', targetKey: 'id' });
TicketSubscription.hasMany(Incident, { foreignKey: 'ticket_id_subscription', sourceKey: 'id' });

Incident.belongsTo(TicketIndividual, { foreignKey: 'ticket_id_individual', targetKey: 'id' });
TicketIndividual.hasMany(Incident, { foreignKey: 'ticket_id_individual', sourceKey: 'id' });

Incident.belongsTo(Payment, { foreignKey: 'payment_id', targetKey: 'id' });
Payment.hasMany(Incident, { foreignKey: 'payment_id', sourceKey: 'id' });

Incident.belongsTo(Subscription, { foreignKey: 'subscription_id', targetKey: 'id' });
Subscription.hasMany(Incident, { foreignKey: 'subscription_id', sourceKey: 'id' });

Incident.belongsTo(Vehicle, { foreignKey: 'vehicle_id', targetKey: 'id' });
Vehicle.hasMany(Incident, { foreignKey: 'vehicle_id', sourceKey: 'id' });

Incident.belongsTo(Client, { foreignKey: 'client_id', targetKey: 'id' });
Client.hasMany(Incident, { foreignKey: 'client_id', sourceKey: 'id' });
