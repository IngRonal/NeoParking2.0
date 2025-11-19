import { Request, Response } from "express";
import { TicketIndividual, TicketIndividualI } from "../models/Ticket_individual";
import { Vehicle } from "../models/Vehicle";  // Importing Vehicle model for relationship
import { ParkingLot } from "../models/Parking"; // Importing ParkingLot model for relationship
import { Square } from "../models/Square"; // Importing Square model for relationship
import { Client } from "../models/Client"; // Importing Client model for checking client type

export class TicketIndividualController {
  // Get all active tickets for individual vehicles
  public async getAllTickets(req: Request, res: Response) {
    try {
      const tickets: TicketIndividualI[] = await TicketIndividual.findAll({
        where: { status: 'activo' },
        include: [Vehicle, ParkingLot, Square], // Include related Vehicle, ParkingLot, and Square data
      });
      res.status(200).json({ tickets });
    } catch (error) {
      res.status(500).json({ error: "Error fetching tickets" });
    }
  }

  // Get a ticket by ID
  public async getTicketById(req: Request, res: Response) {
    try {
      const { id: pk } = req.params;
      const ticket = await TicketIndividual.findOne({
        where: { id: pk },
        include: [Vehicle, ParkingLot, Square], // Include related Vehicle, ParkingLot, and Square data
      });

      if (ticket) {
        res.status(200).json(ticket);
      } else {
        res.status(404).json({ error: "Ticket not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error fetching ticket" });
    }
  }

 // Create a new ticket for an individual vehicle
public async createTicket(req: Request, res: Response) {
  const { vehicle_plate, parking_lot_name, plaza_number, entry_date, entry_time, client_name, vehicle_type, assigned_plaza, status } = req.body;

  try {
    // Verificar que el cliente exista y sea 'individual'
    const client = await Client.findOne({ where: { name: client_name } });
    if (!client) {
      return res.status(400).json({ error: "Client not found" });
    }
    if (client.client_type !== "individual") {
      return res.status(400).json({ error: "Only 'individual' clients can create individual tickets" });
    }

    // Verificar que el vehículo exista
    const vehicle = await Vehicle.findOne({ where: { plate: vehicle_plate } });
    if (!vehicle) {
      return res.status(400).json({ error: "Vehicle not found" });
    }

    // Verificar que el parking lot exista
    const parkingLot = await ParkingLot.findOne({ where: { name: parking_lot_name } });
    if (!parkingLot) {
      return res.status(400).json({ error: "Parking lot not found" });
    }

    // Verificar que la plaza exista dentro del parking
    const plaza = await Square.findOne({ where: { number: plaza_number, parking_lot_name } });
    if (!plaza) {
      return res.status(400).json({ error: "Plaza not found in the specified parking lot" });
    }

    // Crear ticket sin importar tickets anteriores del vehículo
    const body: TicketIndividualI = {
      vehicle_plate,
      parking_lot_name,
      plaza_number,
      entry_date,
      entry_time,
      client_name,
      vehicle_type,
      assigned_plaza,
      status: status || 'activo',  // Default activo
    };

    // Insertar usando FK al vehículo (vehicle.id) si tu modelo lo requiere
    const newTicket = await TicketIndividual.create({
      ...body,
      vehicle_id: vehicle.id // importante si tu FK apunta a vehicle.id
    });

    res.status(201).json(newTicket);

  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}


  // Update a ticket
  public async updateTicket(req: Request, res: Response) {
    const { id: pk } = req.params;
    const { vehicle_plate, parking_lot_name, plaza_number, entry_date, entry_time, client_name, vehicle_type, assigned_plaza, status } = req.body;

    try {
      let body: TicketIndividualI = {
        vehicle_plate,
        parking_lot_name,
        plaza_number,
        entry_date,
        entry_time,
        client_name,
        vehicle_type,
        assigned_plaza,
        status,
      };

      const ticketExist = await TicketIndividual.findOne({
        where: { id: pk },
      });

      if (ticketExist) {
        await ticketExist.update(body);
        res.status(200).json(ticketExist);
      } else {
        res.status(404).json({ error: "Ticket not found" });
      }
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Delete a ticket physically
  public async deleteTicket(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const ticketToDelete = await TicketIndividual.findByPk(id);

      if (ticketToDelete) {
        await ticketToDelete.destroy();
        res.status(200).json({ message: "Ticket deleted successfully" });
      } else {
        res.status(404).json({ error: "Ticket not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error deleting ticket" });
    }
  }

  // Mark a ticket as "salido" (left) logically
  public async markTicketAsLeft(req: Request, res: Response) {
    try {
      const { id: pk } = req.params;
      const ticketToUpdate = await TicketIndividual.findOne({
        where: { id: pk },
      });

      if (ticketToUpdate) {
        await ticketToUpdate.update({ status: 'salido' });
        res.status(200).json({ message: "Ticket marked as 'left'" });
      } else {
        res.status(404).json({ error: "Ticket not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error marking ticket as 'left'" });
    }
  }
}
