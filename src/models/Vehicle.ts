import { DataTypes, Model } from "sequelize";
import { sequelize } from "../database/db";
import { Client } from "./Client";   

export interface VehicleI {
  id?: number;
  plate: string; 
  model: string;  
  brand: string;  
  vehicle_type: "carro" | "motocicleta";  
  client_name: string;  
  status: "ACTIVE" | "INACTIVE";  
}

export class Vehicle extends Model {
  public id!: number;
  public plate!: string;
  public model!: string;
  public brand!: string;
  public vehicle_type!: "carro" | "motocicleta";
  public client_name!: string;  
  public status!: "ACTIVE" | "INACTIVE";
}


Vehicle.init(
  {
    plate: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,  
    },
    model: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    brand: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    vehicle_type: {
      type: DataTypes.ENUM("carro" , "motocicleta"),
      allowNull: false,
    },
    client_name: {
         type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: Client,  // Referencia a la tabla 'Client'
        key: 'name',    // Relación con el campo 'name'
      },
      onDelete: 'NO ACTION',
      onUpdate: 'CASCADE',
    },
    status: {
      type: DataTypes.ENUM("ACTIVE", "INACTIVE"),
      defaultValue: "ACTIVE",
    },
  },
  {
    sequelize,
    modelName: "Vehicle",
    tableName: "vehicles",
    timestamps: false,
  }
);

// Define the relationship: A client can have many vehicles
Vehicle.belongsTo(Client, { foreignKey: 'client_name', targetKey: 'name' });  // Change relation to use 'name'
Client.hasMany(Vehicle, { foreignKey: 'client_name', sourceKey: 'name' });  // Change relation to use 'name'

