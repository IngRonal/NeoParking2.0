import { DataTypes, Model } from "sequelize";
import { sequelize } from "../database/db";
import { TicketSubscription } from "./Ticket_Subscription";  // Ticket de suscripción
import { TicketIndividual } from "./Ticket_individual";  // Ticket individual

export interface AccessI {
  id?: number;
  ticket_id_subscription?: number;  // Foreign key for TicketSubscription
  ticket_id_individual?: number;    // Foreign key for TicketIndividual
  ticket_type: "subscription" | "individual"; // Define type of ticket (subscription or individual)
  access_type: "entry" | "exit";  // Type of access (entry or exit)
  date_time: Date;  // Date and time of access
}

export class Access extends Model {
  public id!: number;
  public ticket_id_subscription?: number;  // Foreign key for TicketSubscription
  public ticket_id_individual?: number;    // Foreign key for TicketIndividual
  public ticket_type!: "subscription" | "individual"; // Store which type of ticket is used
  public access_type!: "entry" | "exit";
  public date_time!: Date;

  // Define the many-to-one relationship with Ticket (both TicketSubscription and TicketIndividual)
  public ticket_subscription!: TicketSubscription;
  public ticket_individual!: TicketIndividual;
}

Access.init(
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
    access_type: {
      type: DataTypes.ENUM("entry", "exit"),
      allowNull: false,
    },
    date_time: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: "Access",
    tableName: "accesses",
    timestamps: false,
  }
);

// Define the relationship with TicketSubscription and TicketIndividual
Access.belongsTo(TicketSubscription, { foreignKey: 'ticket_id_subscription', targetKey: 'id' });
TicketSubscription.hasMany(Access, { foreignKey: 'ticket_id_subscription', sourceKey: 'id' });

Access.belongsTo(TicketIndividual, { foreignKey: 'ticket_id_individual', targetKey: 'id' });
TicketIndividual.hasMany(Access, { foreignKey: 'ticket_id_individual', sourceKey: 'id' });
