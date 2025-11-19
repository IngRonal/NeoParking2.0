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
  public subscription_type!: "mensual" | "anual" | "trimestral";
  public start_date!: Date;
  public end_date!: Date;
  public amount!: number;
  public access_limit!: number;
  public status!: "activo" | "cancelado";

  public vehicles!: Vehicle[];
  public client!: Client;
}

Subscription.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    client_name: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: 'clients',
        key: 'name',
      },
      onUpdate: 'CASCADE',
      onDelete: 'NO ACTION',
      validate: {
        async isCorporate(value: string) {
          const client = await Client.findOne({ where: { name: value } });
          if (client && client.client_type !== "corporate") {
            throw new Error("Solo los clientes corporativos pueden tener suscripciones.");
          }
        },
      },
    },
    subscription_type: {
      type: DataTypes.ENUM("mensual", "anual", "trimestral"),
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

// Relación con Client
Subscription.belongsTo(Client, { foreignKey: 'client_name', targetKey: 'name' });
Client.hasMany(Subscription, { foreignKey: 'client_name', sourceKey: 'name' });

// Relación con Vehicle a través de SubscriptionVehicle
Subscription.belongsToMany(Vehicle, {
  through: SubscriptionVehicle,
  foreignKey: 'subscription_id',  // relación desde Subscription
  otherKey: 'vehicle_plate',      // relación con plate de Vehicle
});

Vehicle.belongsToMany(Subscription, {
  through: SubscriptionVehicle,
  foreignKey: 'vehicle_plate',    // este campo será STRING
  otherKey: 'subscription_id',    // este campo será INTEGER
});
