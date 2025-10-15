import { Request, Response } from "express";
import { Vehicle, VehicleI } from "../models/Vehicle";
import { Client } from "../models/Client";

export class VehicleController {
  // Get all vehicles with status "ACTIVE"
  public async getAllVehicles(req: Request, res: Response) {
    try {
      const vehicles: VehicleI[] = await Vehicle.findAll({
        where: { status: 'ACTIVE' },
      });
      res.status(200).json({ vehicles });
    } catch (error) {
      res.status(500).json({ error: "Error fetching vehicles" });
    }
  }

  // Get a vehicle by ID
  public async getVehicleById(req: Request, res: Response) {
    try {
      const { id: pk } = req.params;
      const vehicle = await Vehicle.findOne({
        where: { id: pk, status: 'ACTIVE' },
      });
      if (vehicle) {
        res.status(200).json(vehicle);
      } else {
        res.status(404).json({ error: "Vehicle not found or inactive" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error fetching vehicle" });
    }
  }

  // Create a new vehicle
  public async createVehicle(req: Request, res: Response) {
  const { plate, model, brand, vehicle_type, client_name, status } = req.body;
  try {
    // Verifica si el cliente con ese nombre existe en la base de datos
    const client = await Client.findOne({
      where: { name: client_name },
    });

    if (!client) {
      return res.status(400).json({ error: "Client name does not exist" });
    }

    const newVehicle = await Vehicle.create({
      plate,
      model,
      brand,
      vehicle_type,
      client_name,  // Usa el nombre del cliente
      status: status || 'ACTIVE',  // Si no se proporciona, asigna 'ACTIVE'
    });

    res.status(201).json(newVehicle);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}

  // Update a vehicle
  public async updateVehicle(req: Request, res: Response) {
    const { id: pk } = req.params;
    const { plate, model, brand, vehicle_type, client_name, status } = req.body;
    try {
      let body: VehicleI = {
        plate,
        model,
        brand,
        vehicle_type,
        client_name,
        status,
      };

      const vehicleExist = await Vehicle.findOne({
        where: { id: pk, status: 'ACTIVE' },
      });

      if (vehicleExist) {
        await vehicleExist.update(body);
        res.status(200).json(vehicleExist);
      } else {
        res.status(404).json({ error: "Vehicle not found or inactive" });
      }
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Delete a vehicle physically
  public async deleteVehicle(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const vehicleToDelete = await Vehicle.findByPk(id);

      if (vehicleToDelete) {
        await vehicleToDelete.destroy();
        res.status(200).json({ message: "Vehicle deleted successfully" });
      } else {
        res.status(404).json({ error: "Vehicle not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error deleting vehicle" });
    }
  }

  // Delete a vehicle logically (change status to "INACTIVE")
  public async deleteVehicleAdv(req: Request, res: Response) {
    try {
      const { id: pk } = req.params;
      const vehicleToUpdate = await Vehicle.findOne({
        where: { id: pk, status: 'ACTIVE' },
      });

      if (vehicleToUpdate) {
        await vehicleToUpdate.update({ status: 'INACTIVE' });
        res.status(200).json({ message: "Vehicle marked as inactive" });
      } else {
        res.status(404).json({ error: "Vehicle not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error marking vehicle as inactive" });
    }
  }
}
