import { DataTypes, Model } from "sequelize";
import { sequelize } from "../database/db";
import { Subscription } from "./Subscription";  // Relación con la suscripción

export interface PaymentI {
  id?: number;
  subscription_id: number;  // Foreign key to Subscription
  amount_paid: number;  // The amount paid, same as the subscription amount
  payment_method: "tarjeta" | "efectivo" | "transferencia";  // Payment method
  payment_date: Date;  // The date of the payment
}

export class Payment extends Model {
  public id!: number;
  public subscription_id!: number;
  public amount_paid!: number;
  public payment_method!: "tarjeta" | "efectivo" | "transferencia";
  public payment_date!: Date;

  // Define the many-to-one relationship with Subscription
  public subscription!: Subscription;
}

Payment.init(
  {
    subscription_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'subscriptions',
        key: 'id',
      },
    },
    amount_paid: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    payment_method: {
      type: DataTypes.ENUM("tarjeta" , "efectivo" , "transferencia"),
      allowNull: false,
    },
    payment_date: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    sequelize,
    modelName: "Payment",
    tableName: "payments",
    timestamps: false,
  }
);

// Define the relationship with Subscription
Payment.belongsTo(Subscription, { foreignKey: 'subscription_id', targetKey: 'id' });
Subscription.hasMany(Payment, { foreignKey: 'subscription_id', sourceKey: 'id' });
