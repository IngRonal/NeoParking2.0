import { DataTypes, Model } from "sequelize";
import { sequelize } from "../database/db";
import { Subscription } from "./Subscription";  // Relación con la suscripción

export interface AbonoI {
  id?: number;
  subscription_id: number;  
  amount_paid: number; 
  payment_method: "efectivo" | "tarjeta" | "transferencia";  
  payment_date: Date;  
  status: "active" | "inactive";  
}

export class Abono extends Model {
  public id!: number;
  public subscription_id!: number;
  public amount_paid!: number;
  public payment_method!:  "efectivo" | "tarjeta" | "transferencia";
  public payment_date!: Date;
  public status!: "active" | "inactive";

  // Define the many-to-one relationship with Subscription
  public subscription!: Subscription;
}

Abono.init(
  {
    subscription_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'subscriptions',  // Reference to the Subscription table
        key: 'id',
      },
    },
    amount_paid: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    payment_method: {
      type: DataTypes.ENUM( "efectivo" , "tarjeta" , "transferencia"),
      allowNull: false,
    },
    payment_date: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("active", "inactive"),
      defaultValue: "active",
    },
  },
  {
    sequelize,
    modelName: "Abono",
    tableName: "abonos",
    timestamps: false,
  }
);

// Define the relationship with Subscription
Abono.belongsTo(Subscription, { foreignKey: 'subscription_id', targetKey: 'id' });
Subscription.hasMany(Abono, { foreignKey: 'subscription_id', sourceKey: 'id' });
