import { Request, Response } from "express";
import { Payment, PaymentI } from "../models/Payments";  // Import the Payment model
import { Subscription } from "../models/Subscription"; // Importing Subscription model for relationship

export class PaymentController {
  // Get all payments for a specific subscription
  public async getAllPayments(req: Request, res: Response) {
    try {
      const { subscription_id } = req.params; // Get subscription_id from params
      const payments: PaymentI[] = await Payment.findAll({
        where: { subscription_id },
        include: [Subscription], // Include the related Subscription data
      });
      res.status(200).json({ payments });
    } catch (error) {
      res.status(500).json({ error: "Error fetching payments" });
    }
  }

  // Get a payment by ID
  public async getPaymentById(req: Request, res: Response) {
    try {
      const { id: pk } = req.params;
      const payment = await Payment.findOne({
        where: { id: pk },
        include: [Subscription], // Include the related Subscription data
      });

      if (payment) {
        res.status(200).json(payment);
      } else {
        res.status(404).json({ error: "Payment not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error fetching payment" });
    }
  }

  // Create a new payment
  public async createPayment(req: Request, res: Response) {
    const { subscription_id, amount_paid, payment_method, payment_date } = req.body;

    try {
      // Check if the subscription exists
      const subscription = await Subscription.findByPk(subscription_id);
      if (!subscription) {
        return res.status(400).json({ error: "Subscription not found" });
      }

      let body: PaymentI = {
        subscription_id,
        amount_paid,
        payment_method,
        payment_date,
      };

      const newPayment = await Payment.create({...body});
      res.status(201).json(newPayment);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Update a payment
  public async updatePayment(req: Request, res: Response) {
    const { id: pk } = req.params;
    const { subscription_id, amount_paid, payment_method, payment_date } = req.body;

    try {
      let body: PaymentI = {
        subscription_id,
        amount_paid,
        payment_method,
        payment_date,
      };

      const paymentExist = await Payment.findOne({
        where: { id: pk },
      });

      if (paymentExist) {
        await paymentExist.update(body);
        res.status(200).json(paymentExist);
      } else {
        res.status(404).json({ error: "Payment not found" });
      }
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Delete a payment physically
  public async deletePayment(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const paymentToDelete = await Payment.findByPk(id);

      if (paymentToDelete) {
        await paymentToDelete.destroy();
        res.status(200).json({ message: "Payment deleted successfully" });
      } else {
        res.status(404).json({ error: "Payment not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error deleting payment" });
    }
  }

  public async deletePaymentLogic(req: Request, res: Response) {
    try {
      const { id: pk } = req.params;
      const paymentToUpdate = await Payment.findOne({
        where: { id: pk },
      });

      if (paymentToUpdate) {
        // Update the payment's status to "deleted" instead of destroying it
        await paymentToUpdate.update({ payment_status: "deleted" });
        res.status(200).json({ message: "Payment marked as deleted" });
      } else {
        res.status(404).json({ error: "Payment not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error marking payment as deleted" });
    }
  }
}
