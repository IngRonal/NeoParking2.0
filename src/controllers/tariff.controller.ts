import { Request, Response } from "express";
import { Tariff, TariffI } from "../models/Tariff";
import { ParkingLot } from "../models/Parking";

export class TariffController {
  // Get all tariffs for a parking lot
  public async getAllTariffs(req: Request, res: Response) {
    try {
      const { parking_lot_name } = req.params; // Get parking lot name from params
      const tariffs: TariffI[] = await Tariff.findAll({
        where: { parking_lot_name },
      });
      res.status(200).json({ tariffs });
    } catch (error) {
      res.status(500).json({ error: "Error fetching tariffs" });
    }
  }

  // Get a tariff by ID
  public async getTariffById(req: Request, res: Response) {
    try {
      const { id: pk } = req.params;
      const tariff = await Tariff.findOne({
        where: { id: pk },
      });
      if (tariff) {
        res.status(200).json(tariff);
      } else {
        res.status(404).json({ error: "Tariff not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error fetching tariff" });
    }
  }

  // Create a new tariff
  public async createTariff(req: Request, res: Response) {
    const { parking_lot_name, time_slot_start, time_slot_end, tariff_type, amount } = req.body; // Added 'amount'
    try {
      let body: TariffI = {
        parking_lot_name,
        time_slot_start,
        time_slot_end,
        tariff_type,
        amount, // Added amount field
      };

      const newTariff = await Tariff.create({ ...body });
      res.status(201).json(newTariff);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Update a tariff
  public async updateTariff(req: Request, res: Response) {
    const { id: pk } = req.params;
    const { parking_lot_name, time_slot_start, time_slot_end, tariff_type, amount } = req.body; // Added 'amount'
    try {
      let body: TariffI = {
        parking_lot_name,
        time_slot_start,
        time_slot_end,
        tariff_type,
        amount, // Added amount field
      };

      const tariffExist = await Tariff.findOne({
        where: { id: pk },
      });

      if (tariffExist) {
        await tariffExist.update(body);
        res.status(200).json(tariffExist);
      } else {
        res.status(404).json({ error: "Tariff not found" });
      }
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Delete a tariff physically
  public async deleteTariff(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const tariffToDelete = await Tariff.findByPk(id);

      if (tariffToDelete) {
        await tariffToDelete.destroy();
        res.status(200).json({ message: "Tariff deleted successfully" });
      } else {
        res.status(404).json({ error: "Tariff not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error deleting tariff" });
    }
  }

  // Delete a tariff logically (if applicable)
  public async deleteTariffAdv(req: Request, res: Response) {
    try {
      const { id: pk } = req.params;
      const tariffToUpdate = await Tariff.findOne({
        where: { id: pk },
      });

      if (tariffToUpdate) {
        await tariffToUpdate.update({ status: 'INACTIVE' }); // If you want a soft delete, set status to INACTIVE
        res.status(200).json({ message: "Tariff marked as inactive" });
      } else {
        res.status(404).json({ error: "Tariff not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error marking tariff as inactive" });
    }
  }
}

