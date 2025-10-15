import { Request, Response } from "express";
import { ParkingLot, ParkingLotI } from "../models/Parking";

export class ParkingLotController {
  // Get all parking lots with status "ACTIVE"
  public async getAllParkingLots(req: Request, res: Response) {
    try {
      const parkingLots: ParkingLotI[] = await ParkingLot.findAll({
        where: { status: 'ACTIVE' },
      });
      res.status(200).json({ parkingLots });
    } catch (error) {
      res.status(500).json({ error: "Error fetching parking lots" });
    }
  }

  // Get a parking lot by ID
  public async getParkingLotById(req: Request, res: Response) {
    try {
      const { id: pk } = req.params;
      const parkingLot = await ParkingLot.findOne({
        where: { id: pk, status: 'ACTIVE' },
      });
      if (parkingLot) {
        res.status(200).json(parkingLot);
      } else {
        res.status(404).json({ error: "Parking lot not found or inactive" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error fetching parking lot" });
    }
  }

  // Create a new parking lot
  public async createParkingLot(req: Request, res: Response) {
    const { name, location, total_capacity, available_capacity, status } = req.body;
    try {
      let body: ParkingLotI = {
        name,
        location,
        total_capacity,
        available_capacity,
        status: status || 'ACTIVE',  // default to ACTIVE if no status is provided
      };

      const newParkingLot = await ParkingLot.create({...body});
      res.status(201).json(newParkingLot);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Update a parking lot
  public async updateParkingLot(req: Request, res: Response) {
    const { id: pk } = req.params;
    const { name, location, total_capacity, available_capacity, status } = req.body;
    try {
      let body: ParkingLotI = {
        name,
        location,
        total_capacity,
        available_capacity,
        status,
      };

      const parkingLotExist = await ParkingLot.findOne({
        where: { id: pk, status: 'ACTIVE' },
      });

      if (parkingLotExist) {
        await parkingLotExist.update(body);
        res.status(200).json(parkingLotExist);
      } else {
        res.status(404).json({ error: "Parking lot not found or inactive" });
      }
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Delete a parking lot physically
  public async deleteParkingLot(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const parkingLotToDelete = await ParkingLot.findByPk(id);

      if (parkingLotToDelete) {
        await parkingLotToDelete.destroy();
        res.status(200).json({ message: "Parking lot deleted successfully" });
      } else {
        res.status(404).json({ error: "Parking lot not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error deleting parking lot" });
    }
  }

  // Delete a parking lot logically (change status to "INACTIVE")
  public async deleteParkingLotAdv(req: Request, res: Response) {
    try {
      const { id: pk } = req.params;
      const parkingLotToUpdate = await ParkingLot.findOne({
        where: { id: pk, status: 'ACTIVE' },
      });

      if (parkingLotToUpdate) {
        await parkingLotToUpdate.update({ status: 'INACTIVE' });
        res.status(200).json({ message: "Parking lot marked as inactive" });
      } else {
        res.status(404).json({ error: "Parking lot not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error marking parking lot as inactive" });
    }
  }
}
