import { Request, Response } from "express";
import { Liquidation, LiquidationI } from "../models/liquidation";
import { TicketSubscription } from "../models/Ticket_Subscription";  // Importing TicketSubscription model for relationship
import { TicketIndividual } from "../models/Ticket_individual";  // Importing TicketIndividual model for relationship
import { Tariff } from "../models/Tariff"; // Importing Tariff model for tariff details
import { Client } from "../models/Client"; // Importing Client model to check client type

export class LiquidationController {
  // Get all liquidations with status "pendiente"
  public async getAllLiquidations(req: Request, res: Response) {
    try {
      const liquidations: LiquidationI[] = await Liquidation.findAll({
        where: { payment_status: 'pendiente' },
        include: [TicketSubscription, TicketIndividual, Tariff], // Include related data
      });
      res.status(200).json({ liquidations });
    } catch (error) {
      res.status(500).json({ error: "Error fetching liquidations" });
    }
  }

  // Get a liquidation by ID
  public async getLiquidationById(req: Request, res: Response) {
    try {
      const { id: pk } = req.params;
      const liquidation = await Liquidation.findOne({
        where: { id: pk },
        include: [TicketSubscription, TicketIndividual, Tariff], // Include related data
      });

      if (liquidation) {
        res.status(200).json(liquidation);
      } else {
        res.status(404).json({ error: "Liquidation not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error fetching liquidation" });
    }
  }

  // Create a new liquidation
  public async createLiquidation(req: Request, res: Response) {
    const { ticket_id, ticket_type, exit_date, exit_time, total_to_pay, tariff_applied, excess_amount, amount_paid, payment_status, payment_method } = req.body;

    try {
      let ticket;

      // Validación según el tipo de ticket
      if (ticket_type === "subscription") {
        // Obtener el ticket de suscripción
        ticket = await TicketSubscription.findByPk(ticket_id);

        if (!ticket) {
          return res.status(400).json({ error: "Subscription ticket not found" });
        }

        // Verificar si el cliente asociado a este ticket es de tipo 'corporate'
        const client = await Client.findOne({ where: { name: ticket.client_name } }); // Get client using client_name from ticket

        if (client?.client_type !== "corporate") {
          return res.status(400).json({ error: "Only 'corporate' clients can create a liquidation for a subscription ticket" });
        }
      } else if (ticket_type === "individual") {
        // Obtener el ticket individual
        ticket = await TicketIndividual.findByPk(ticket_id);

        if (!ticket) {
          return res.status(400).json({ error: "Individual ticket not found" });
        }
      } else {
        return res.status(400).json({ error: "Invalid ticket type" });
      }

      // Check if the tariff exists
      const tariff = await Tariff.findByPk(tariff_applied);
      if (!tariff) {
        return res.status(400).json({ error: "Tariff not found" });
      }

      // Crear el objeto para la nueva liquidación
      let body: LiquidationI = {
        ticket_type,
        exit_date,
        exit_time,
        total_to_pay,
        tariff_applied,
        excess_amount,
        amount_paid,
        payment_status: payment_status || 'pendiente', // default to 'pendiente' if no status is provided
        payment_method,
      };

      // Asignar el ticket_id correcto según el tipo de ticket
      if (ticket_type === "subscription") {
        body.ticket_id_subscription = ticket.id;
      } else if (ticket_type === "individual") {
        body.ticket_id_individual = ticket.id;
      }

      // Crear la liquidación
      const newLiquidation = await Liquidation.create({...body});
      res.status(201).json(newLiquidation);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Update a liquidation
  public async updateLiquidation(req: Request, res: Response) {
    const { id: pk } = req.params;
    const { ticket_id, ticket_type, exit_date, exit_time, total_to_pay, tariff_applied, excess_amount, amount_paid, payment_status, payment_method } = req.body;

    try {
      let updatedData: LiquidationI = {
        ticket_type,
        exit_date,
        exit_time,
        total_to_pay,
        tariff_applied,
        excess_amount,
        amount_paid,
        payment_status,
        payment_method,
      };

      // Dependiendo del tipo de ticket, asignamos el ticket_id adecuado
      if (ticket_type === "subscription") {
        updatedData.ticket_id_subscription = ticket_id;
      } else if (ticket_type === "individual") {
        updatedData.ticket_id_individual = ticket_id;
      }

      // Buscar la liquidación existente
      const liquidationExist = await Liquidation.findOne({
        where: { id: pk },
      });

      if (liquidationExist) {
        // Actualizar la liquidación
        await liquidationExist.update(updatedData);
        res.status(200).json(liquidationExist);
      } else {
        res.status(404).json({ error: "Liquidation not found" });
      }
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Delete a liquidation physically
  public async deleteLiquidation(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const liquidationToDelete = await Liquidation.findByPk(id);

      if (liquidationToDelete) {
        await liquidationToDelete.destroy();
        res.status(200).json({ message: "Liquidation deleted successfully" });
      } else {
        res.status(404).json({ error: "Liquidation not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error deleting liquidation" });
    }
  }

  // Mark a liquidation as paid (payment_status = "pago")
  public async markLiquidationAsPaid(req: Request, res: Response) {
    try {
      const { id: pk } = req.params;
      const liquidationToUpdate = await Liquidation.findOne({
        where: { id: pk },
      });

      if (liquidationToUpdate) {
        await liquidationToUpdate.update({ payment_status: 'pago' });
        res.status(200).json({ message: "Liquidation marked as paid" });
      } else {
        res.status(404).json({ error: "Liquidation not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error marking liquidation as paid" });
    }
  }

   // Delete a liquidation logically (change status to "eliminada")
  public async deleteLiquidationLogic(req: Request, res: Response) {
    try {
      const { id: pk } = req.params;
      const liquidationToUpdate = await Liquidation.findOne({
        where: { id: pk },
      });

      if (liquidationToUpdate) {
        await liquidationToUpdate.update({ payment_status: "eliminada" });  // Change status to "eliminada"
        res.status(200).json({ message: "Liquidation marked as deleted" });
      } else {
        res.status(404).json({ error: "Liquidation not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error marking liquidation as deleted" });
    }
  }
}
