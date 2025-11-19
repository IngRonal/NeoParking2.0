import { Request, Response } from "express";
import { Square, SqueareI } from "../models/Square";
import { ParkingLot } from "../models/Parking";  // Asegúrate de importar el modelo ParkingLot

export class SquareController {
  // Get all squares with status "libre"
  public async getAllSquares(req: Request, res: Response) {
  try {
    const squares: SqueareI[] = await Square.findAll();
    res.status(200).json({ squares });
  } catch (error: any) {
    res.status(500).json({ error: "Error fetching squares: " + error.message });
  }
}


// Get a square by ID
public async getSquareById(req: Request, res: Response) {
  try {
    const { id: pk } = req.params;
    const square = await Square.findOne({
      where: { id: pk }, 
    });

    if (square) {
      res.status(200).json(square);
    } else {
      res.status(404).json({ error: "Square not found" });
    }
  } catch (error: any) {
    res.status(500).json({ error: "Error fetching square: " + error.message });
  }
}


  // Create a new square
  public async createSquare(req: Request, res: Response) {
    const { parking_lot_name, number, plaza_type, status } = req.body;

    try {
      // Verifica si el parking lot con el nombre proporcionado existe
      const parkingLot = await ParkingLot.findOne({
        where: { name: parking_lot_name },
      });

      if (!parkingLot) {
        return res.status(400).json({ error: "Parking lot name does not exist" });
      }

      // Crear el cuerpo del nuevo square
      let body: SqueareI = {
        parking_lot_name,  // Usamos el nombre de parking_lot
        number,
        plaza_type,
        status: status || 'libre',  // Default to "libre" if no status is provided
      };

      // Crear el nuevo square en la base de datos
      const newSquare = await Square.create({ ...body });
      res.status(201).json(newSquare);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Update a square
  public async updateSquare(req: Request, res: Response) {
    const { id: pk } = req.params;
    const { parking_lot_name, number, plaza_type, status } = req.body;
    try {
      // Verifica si el parking lot con el nombre proporcionado existe
      const parkingLot = await ParkingLot.findOne({
        where: { name: parking_lot_name },
      });

      if (!parkingLot) {
        return res.status(400).json({ error: "Parking lot name does not exist" });
      }

      // Crear el cuerpo del square actualizado
      let body: SqueareI = {
        parking_lot_name,
        number,
        plaza_type,
        status,
      };

      const squareExist = await Square.findOne({
        where: { id: pk },
      });

      if (squareExist) {
        await squareExist.update(body);
        res.status(200).json(squareExist);
      } else {
        res.status(404).json({ error: "Square not found or occupied" });
      }
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Delete a square physically
  public async deleteSquare(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const squareToDelete = await Square.findByPk(id);

      if (squareToDelete) {
        await squareToDelete.destroy();
        res.status(200).json({ message: "Square deleted successfully" });
      } else {
        res.status(404).json({ error: "Square not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error deleting square" });
    }
  }

  // Delete a square logically (change status to "ocupada")
  public async deleteSquareAdv(req: Request, res: Response) {
    try {
      const { id: pk } = req.params;
      const squareToUpdate = await Square.findOne({
        where: { id: pk },
      });

      if (squareToUpdate) {
        await squareToUpdate.update({ status: 'ocupada' });
        res.status(200).json({ message: "Square marked as occupied" });
      } else {
        res.status(404).json({ error: "Square not found or already occupied" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error marking square as occupied" });
    }
  }

  // SquareController.ts
public async getSquaresByParkingLot(req: Request, res: Response) {
  const { parkingLotName } = req.params;

  try {
    const squares: SqueareI[] = await Square.findAll({
      where: { parking_lot_name: parkingLotName }
    });
    res.status(200).json({ squares });
  } catch (error) {
    res.status(500).json({ error: "Error fetching squares" });
  }
}

}
