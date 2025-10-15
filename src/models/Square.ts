import { DataTypes, Model } from "sequelize";
import { sequelize } from "../database/db";
import { ParkingLot } from "./Parking";  

export interface SqueareI {
  id?: number;
  parking_lot_name: string;  
  number: number;  
  plaza_type: "compacta" | "grande";  
  status: "ocupada" | "libre";  
}

export class Square extends Model {
  public id!: number;
  public parking_lot_name!: string;  
  public number!: number;
  public plaza_type!: "compacta" | "grande";
  public status!: "ocupada" | "libre";
}



Square.init(
  {
    parking_lot_name: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: 'parking_lots',  
        key: 'name',  
      },
    },
    number: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,  
    },
    plaza_type: {
      type: DataTypes.ENUM("compacta" , "grande"),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("ocupada" , "libre"),
      defaultValue: "libre",  
    },
  },
  {
    sequelize,
    modelName: "Plaza",
    tableName: "plazas",
    timestamps: false,
  }
);

// Define the relationship: A parking lot can have many plazas
Square.belongsTo(ParkingLot, { foreignKey: 'parking_lot_name', targetKey: 'name' });  
ParkingLot.hasMany(Square, { foreignKey: 'parking_lot_name', sourceKey: 'name' });   