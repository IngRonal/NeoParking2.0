import { DataTypes, Model } from "sequelize";
import { sequelize } from "../database/db";
import { Vehicle } from "./Vehicle";
import { Client } from "./Client";
import { SubscriptionVehicle } from "./SubscriptionVehicle";

export interface SubscriptionI {
  id?: number;
  client_name: string;  
  subscription_type: "mensual" | "anual" | "trimestral"; 
  start_date: Date;
  end_date: Date;
  amount: number;
  access_limit: number;
  status: "activo" | "cancelado"; 
}

export class Subscription extends Model {
  public id!: number;
  public client_name!: string;  
  public subscription_type!: "mensual" | "anual" | "trimestral"; // Changed to English for consistency
  public start_date!: Date;
  public end_date!: Date;
  public amount!: number;
  public access_limit!: number;
  public status!: "activo" | "cancelado"; // Changed to English for consistency

  // Define the many-to-many relationship with Vehicle through the SubscriptionVehicle model
  public vehicles!: Vehicle[];

  // Define the one-to-many relationship with Client
  public client!: Client;
}

Subscription.init(
  {
    client_name: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: 'clients',
        key: 'name',
      },
      validate: {
        // Validation to check if the client is of type 'corporate'
        async isCorporate(value: string) {
          const client = await Client.findOne({ where: { name: value } });
          if (client && client.client_type !== "corporate") {
            throw new Error("Only corporate clients can have subscriptions.");
          }
        },
      },
    },
    subscription_type: {
      type: DataTypes.ENUM("mensual" , "anual" , "trimestral"),
      allowNull: false,
    },
    start_date: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    end_date: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    amount: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    access_limit: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
      },
    },
    status: {
      type: DataTypes.ENUM("activo", "cancelado"),
      defaultValue: "activo",
    },
  },
  {
    sequelize,
    modelName: "Subscription",
    tableName: "subscriptions",
    timestamps: false,
  }
);

// Define the one-to-many relationship with Client
Subscription.belongsTo(Client, { foreignKey: 'client_name', targetKey: 'name' }); // Associate subscription with a client
Client.hasMany(Subscription, { foreignKey: 'client_name', sourceKey: 'name' });  // A client can have many subscriptions

// Define the many-to-many relationship with Vehicle
Subscription.belongsToMany(Vehicle, { 
  through: SubscriptionVehicle, 
  foreignKey: 'subscription_id', 
  otherKey: 'vehicle_plate' 
});
Vehicle.belongsToMany(Subscription, { 
  through: SubscriptionVehicle, 
  foreignKey: 'vehicle_plate', 
  otherKey: 'subscription_id' 
});
