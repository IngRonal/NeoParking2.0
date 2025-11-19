import { Request, Response } from "express";
import { Abono, AbonoI } from "../models/deposit";
import { Subscription } from "../models/Subscription"; // Importing Subscription model for relationship

export class AbonoController {
  // Get all payments (abonos) with status "active"
  public async getAllAbonos(req: Request, res: Response) {
  try {
    const abonos: AbonoI[] = await Abono.findAll({
      // Quitar condición de status
      include: [Subscription], // Include la data de la suscripción relacionada
    });
    res.status(200).json({ abonos });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error fetching payments (abonos)" });
  }
}


  // Get a payment (abono) by ID
  public async getAbonoById(req: Request, res: Response) {
    try {
      const { id: pk } = req.params;
      const abono = await Abono.findOne({
        where: { id: pk },
        include: [Subscription], // Include the related Subscription data
      });

      if (abono) {
        res.status(200).json(abono);
      } else {
        res.status(404).json({ error: "Payment (abono) not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error fetching payment (abono)" });
    }
  }

  // Create a new payment (abono)
  public async createAbono(req: Request, res: Response) {
    const { subscription_id, amount_paid, payment_method, payment_date, status } = req.body;

    try {
      // Check if the subscription exists
      const subscription = await Subscription.findByPk(subscription_id);
      if (!subscription) {
        return res.status(400).json({ error: "Subscription not found" });
      }

      let body: AbonoI = {
        subscription_id,
        amount_paid,
        payment_method,
        payment_date,
        status: status || 'active', // Default to active if no status is provided
      };

      const newAbono = await Abono.create({...body});
      res.status(201).json(newAbono);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Update a payment (abono)
  public async updateAbono(req: Request, res: Response) {
    const { id: pk } = req.params;
    const { subscription_id, amount_paid, payment_method, payment_date, status } = req.body;

    try {
      let body: AbonoI = {
        subscription_id,
        amount_paid,
        payment_method,
        payment_date,
        status,
      };

      const abonoExist = await Abono.findOne({
        where: { id: pk },
      });

      if (abonoExist) {
        await abonoExist.update(body);
        res.status(200).json(abonoExist);
      } else {
        res.status(404).json({ error: "Payment (abono) not found" });
      }
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Delete a payment (abono) physically
  public async deleteAbono(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const abonoToDelete = await Abono.findByPk(id);

      if (abonoToDelete) {
        await abonoToDelete.destroy();
        res.status(200).json({ message: "Payment (abono) deleted successfully" });
      } else {
        res.status(404).json({ error: "Payment (abono) not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error deleting payment (abono)" });
    }
  }

  // Delete a payment (abono) logically (change status to "inactive")
  public async cancelAbono(req: Request, res: Response) {
    try {
      const { id: pk } = req.params;
      const abonoToUpdate = await Abono.findOne({
        where: { id: pk },
      });

      if (abonoToUpdate) {
        await abonoToUpdate.update({ status: 'inactive' });
        res.status(200).json({ message: "Payment (abono) marked as inactive" });
      } else {
        res.status(404).json({ error: "Payment (abono) not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error marking payment (abono) as inactive" });
    }
  }
}
