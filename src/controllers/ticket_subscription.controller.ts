import { Request, Response } from "express";
import { TicketSubscription, TicketSubscriptionI } from "../models/Ticket_Subscription";
import { Vehicle } from "../models/Vehicle";  // Importing Vehicle model for relationship
import { ParkingLot } from "../models/Parking"; // Importing ParkingLot model for relationship
import { Square } from "../models/Square"; // Importing Square model for relationship
import { Subscription } from "../models/Subscription"; // Importing Subscription model for relationship
import { Client } from "../models/Client"; // Importing Client model for checking client type

export class TicketSubscriptionController {
  // Get all active tickets for corporate clients
  public async getAllTickets(req: Request, res: Response) {
    try {
      const tickets: TicketSubscriptionI[] = await TicketSubscription.findAll({
        where: { status: 'pendiente' },  // Only active tickets
        include: [Vehicle, ParkingLot, Square, Subscription], // Include related data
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
      const ticket = await TicketSubscription.findOne({
        where: { id: pk },
        include: [Vehicle, ParkingLot, Square, Subscription], // Include related data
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

  // Create a new ticket for corporate clients only
  public async createTicket(req: Request, res: Response) {
    const { vehicle_plate, parking_lot_name, plaza_number, subscription_id, entry_date, entry_time, client_name, vehicle_type, assigned_plaza, status } = req.body;

    try {
      // Check if the client is of type 'corporate'
      const client = await Client.findOne({
        where: { name: client_name }
      });

      if (!client) {
        return res.status(400).json({ error: "Client not found" });
      }

      if (client.client_type !== "corporate") {
        return res.status(400).json({ error: "Only 'corporate' clients can create tickets for subscriptions" });
      }

      // Check if the subscription exists
      const subscription = await Subscription.findByPk(subscription_id);
      if (!subscription) {
        return res.status(400).json({ error: "Subscription not found" });
      }

      // Check if the vehicle exists
      const vehicle = await Vehicle.findOne({
        where: { plate: vehicle_plate }
      });

      if (!vehicle) {
        return res.status(400).json({ error: "Vehicle not found" });
      }

      // Check if the parking lot exists
      const parkingLot = await ParkingLot.findOne({
        where: { name: parking_lot_name }
      });

      if (!parkingLot) {
        return res.status(400).json({ error: "Parking lot not found" });
      }

      // Check if the plaza exists
      const plaza = await Square.findOne({
        where: { number: plaza_number, parking_lot_name }
      });

      if (!plaza) {
        return res.status(400).json({ error: "Plaza not found in the specified parking lot" });
      }

      let body: TicketSubscriptionI = {
        vehicle_plate,
        parking_lot_name,
        plaza_number,
        subscription_id,
        entry_date,
        entry_time,
        client_name,
        vehicle_type,
        assigned_plaza,
        status: status || 'pendiente',  // default to 'pendiente' if no status is provided
      };

      const newTicket = await TicketSubscription.create({...body});
      res.status(201).json(newTicket);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Update a ticket
  public async updateTicket(req: Request, res: Response) {
    const { id: pk } = req.params;
    const { vehicle_plate, parking_lot_name, plaza_number, subscription_id, entry_date, entry_time, client_name, vehicle_type, assigned_plaza, status } = req.body;

    try {
      let body: TicketSubscriptionI = {
        vehicle_plate,
        parking_lot_name,
        plaza_number,
        subscription_id,
        entry_date,
        entry_time,
        client_name,
        vehicle_type,
        assigned_plaza,
        status,
      };

      const ticketExist = await TicketSubscription.findOne({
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
      const ticketToDelete = await TicketSubscription.findByPk(id);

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
      const ticketToUpdate = await TicketSubscription.findOne({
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
