import { Request, Response } from "express";
import { Vehicle, VehicleI } from "../models/Vehicle";
import { Client } from "../models/Client";

export class VehicleController {
  // Get all vehicles with status "ACTIVE"
  public async getAllVehicles(req: Request, res: Response) {
  try {
    const vehicles: VehicleI[] = await Vehicle.findAll(); // sin filtro
    res.status(200).json({ vehicles });
  } catch (error) {
    res.status(500).json({ error: "Error fetching all vehicles" });
  }
}

  // Get a vehicle by ID
  public async getVehicleById(req: Request, res: Response) {
  try {
    const { id: pk } = req.params;
    const vehicle = await Vehicle.findOne({
      where: { id: pk }, // 👈 Se eliminó el filtro status: 'ACTIVE'
    });

    if (vehicle) {
      res.status(200).json(vehicle);
    } else {
      res.status(404).json({ error: "Vehicle not found" });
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
    // Construcción del cuerpo actualizado
    const body: VehicleI = {
      plate,
      model,
      brand,
      vehicle_type,
      client_name,
      status,
    };

    // 🔹 Buscar por ID (sin importar si está ACTIVE o INACTIVE)
    const vehicleExist = await Vehicle.findOne({
      where: { id: pk },
    });

    if (vehicleExist) {
      // 🔹 Actualizar el vehículo
      await vehicleExist.update(body);
      res.status(200).json(vehicleExist);
    } else {
      res.status(404).json({ error: "Vehicle not found" });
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

    // Buscar el vehículo por ID (sin importar su estado actual)
    const vehicleToUpdate = await Vehicle.findOne({ where: { id: pk } });

    if (!vehicleToUpdate) {
      return res.status(404).json({ error: "Vehicle not found" });
    }

    // Si ya está inactivo, avisar que no hay nada que hacer
    if (vehicleToUpdate.status === 'INACTIVE') {
      return res.status(400).json({ message: "Vehicle is already inactive" });
    }

    // Cambiar estado a INACTIVE (borrado lógico)
    await vehicleToUpdate.update({ status: 'INACTIVE' });

    res.status(200).json({ message: "Vehicle marked as inactive" });

  } catch (error: any) {
    res.status(500).json({ error: error.message || "Error marking vehicle as inactive" });
  }
}
public async getVehiclesByClient(req: Request, res: Response): Promise<void> {
  try {
    const { clientName } = req.params;

    const vehicles = await Vehicle.findAll({
      where: { client_name: clientName }
    });

    if (!vehicles || vehicles.length === 0) {
      res.status(404).json({ message: "No se encontraron vehículos para este cliente" });
      return;
    }

    res.json(vehicles);
  } catch (error: any) {
    console.error("Error obteniendo vehículos por cliente:", error);
    res.status(500).json({ message: "Error interno del servidor" });
  }
}

}
