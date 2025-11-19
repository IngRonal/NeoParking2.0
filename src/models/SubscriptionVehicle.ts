import { DataTypes, Model } from "sequelize";
import { sequelize } from "../database/db";
import { Vehicle } from "./Vehicle";
import { Subscription } from "./Subscription";

export class SubscriptionVehicle extends Model {
  public subscription_id!: number;
  public vehicle_plate!: string;
}

SubscriptionVehicle.init(
  {
    subscription_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Subscription,
        key: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    vehicle_plate: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: Vehicle,
        key: 'plate', // referencia correcta al campo STRING
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
  },
  {
    sequelize,
    modelName: "SubscriptionVehicle",
    tableName: "subscription_vehicles",
    timestamps: false,
  }
);
