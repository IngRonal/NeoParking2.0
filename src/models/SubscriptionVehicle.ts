import { DataTypes, Model } from "sequelize";
import { sequelize } from "../database/db";
import { Vehicle } from "./Vehicle";
import e from "express";

export class SubscriptionVehicle extends Model {
  public subscription_id!: number;  // Foreign key to Subscription
  public vehicle_plate!: string;    // Foreign key to Vehicle
}

SubscriptionVehicle.init(
  {
    subscription_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'subscriptions',  // Referring to Subscription
        key: 'id',
      },
    },
    vehicle_plate: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model:  Vehicle,  // Referring to Vehicle
        key: 'plate',
      },
    },
  },
  {
    sequelize,
    modelName: "SubscriptionVehicle",
    tableName: "subscription_vehicles",
    timestamps: false,
  }
);
