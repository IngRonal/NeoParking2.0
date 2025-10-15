import { Request, Response } from "express";
import { Access, AccessI } from "../models/access";
import { TicketSubscription } from "../models/Ticket_Subscription";  // Importing TicketSubscription model for relationship
import { TicketIndividual } from "../models/Ticket_individual";  // Importing TicketIndividual model for relationship
import { Liquidation } from "../models/liquidation";  // Importing Liquidation model to check if ticket is paid

export class AccessController {
  // Get all accesses (both entry and exit)
  public async getAllAccesses(req: Request, res: Response) {
    try {
      const accesses: AccessI[] = await Access.findAll({
        include: [
          { model: TicketSubscription, required: false },  // Include TicketSubscription data
          { model: TicketIndividual, required: false }     // Include TicketIndividual data
        ],
      });
      res.status(200).json({ accesses });
    } catch (error) {
      res.status(500).json({ error: "Error fetching accesses" });
    }
  }

  // Get an access record by ID
  public async getAccessById(req: Request, res: Response) {
    try {
      const { id: pk } = req.params;
      const access = await Access.findOne({
        where: { id: pk },
        include: [
          { model: TicketSubscription, required: false },
          { model: TicketIndividual, required: false }
        ],
      });

      if (access) {
        res.status(200).json(access);
      } else {
        res.status(404).json({ error: "Access record not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error fetching access" });
    }
  }

  // Create a new access record (either entry or exit)
  public async createAccess(req: Request, res: Response) {
    const { ticket_id, access_type, ticket_type } = req.body;
    let { date_time } = req.body;  // We expect ticket_type to be provided as either 'subscription' or 'individual'

    try {
      // Initialize ticket variable to hold the ticket object
      let ticket;

      // Check if the ticket exists (either TicketSubscription or TicketIndividual)
      if (ticket_type === "subscription") {
        ticket = await TicketSubscription.findByPk(ticket_id);
      } else if (ticket_type === "individual") {
        ticket = await TicketIndividual.findByPk(ticket_id);
      }

      if (!ticket) {
        return res.status(400).json({ error: "Ticket not found" });
      }

      // Check if the ticket has an associated liquidation, and if it's paid
      let liquidation;
      if (ticket_type === "subscription") {
        liquidation = await Liquidation.findOne({
          where: { ticket_id, ticket_type: "subscription" }
        });
      } else if (ticket_type === "individual") {
        liquidation = await Liquidation.findOne({
          where: { ticket_id, ticket_type: "individual" }
        });
      }

      // Declare access_type as 'let' so we can modify it dynamically
      let newAccessType = access_type;

      // If the ticket has been paid, set the access as "exit", otherwise "entry"
      if (liquidation && liquidation.payment_status === "pago") {
        newAccessType = "exit";
        date_time = liquidation.payment_method === "tarjeta" ? liquidation.update : date_time; // Use the payment timestamp for exit
      } else {
        newAccessType = "entry";
        date_time = ticket?.entry_time || date_time; // Use the entry time of the ticket
      }

      // Create the access record, assign ticket_id based on the ticket_type
      const newAccess: any = {
        access_type: newAccessType,
        date_time,
        ticket_type,
        ticket_id_subscription: ticket_type === "subscription" ? ticket.id : undefined,
        ticket_id_individual: ticket_type === "individual" ? ticket.id : undefined,
      };

      // Create the access record
      const createdAccess = await Access.create(newAccess);
      res.status(201).json(createdAccess);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Update an access record
  public async updateAccess(req: Request, res: Response) {
  const { id: pk } = req.params;
  const { access_type, date_time, ticket_type, ticket_id } = req.body;

  try {
    // Preparar los datos actualizados
    let updatedData: AccessI = {
      access_type,
      date_time,
      ticket_type, // El tipo de ticket también se actualiza
    };

    // Dependiendo del tipo de ticket, actualizamos el campo correspondiente
    if (ticket_type === "subscription") {
      updatedData.ticket_id_subscription = ticket_id;
    } else if (ticket_type === "individual") {
      updatedData.ticket_id_individual = ticket_id;
    }

    // Buscar el acceso existente
    const accessExist = await Access.findOne({
      where: { id: pk },
    });

    if (accessExist) {
      // Actualizar el acceso
      await accessExist.update(updatedData);
      res.status(200).json(accessExist);
    } else {
      res.status(404).json({ error: "Access record not found" });
    }
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}

  // Delete an access record physically
  public async deleteAccess(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const accessToDelete = await Access.findByPk(id);

      if (accessToDelete) {
        await accessToDelete.destroy();
        res.status(200).json({ message: "Access record deleted successfully" });
      } else {
        res.status(404).json({ error: "Access record not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error deleting access" });
    }
  }

  public async deleteAccessLogic(req: Request, res: Response) {
    try {
      const { id: pk } = req.params;
      const accessToUpdate = await Access.findOne({
        where: { id: pk },
      });

      if (accessToUpdate) {
        // Mark the access as "deleted" instead of destroying it
        await accessToUpdate.update({ access_type: "eliminado" });  // Logic delete by changing access_type or another status
        res.status(200).json({ message: "Access marked as deleted" });
      } else {
        res.status(404).json({ error: "Access record not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error marking access as deleted" });
    }
  }
}
