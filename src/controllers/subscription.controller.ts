import { Request, Response } from "express";
import { Subscription, SubscriptionI } from "../models/Subscription";
import { Op } from "sequelize";
import { Client } from "../models/Client"; // Importing Client model to validate client type
import { Vehicle } from "../models/Vehicle"; // Importing Vehicle model for the many-to-many relationship
import { SubscriptionVehicle } from "../models/SubscriptionVehicle"; // Importing SubscriptionVehicle model for relationship

export class SubscriptionController {
  // Get all subscriptions with status "activo"
  public async getAllSubscriptions(req: Request, res: Response) {
    try {
      const subscriptions: SubscriptionI[] = await Subscription.findAll({
        where: { status: 'activo' },
        include: [Client, Vehicle], // Include client and vehicles for each subscription
      });
      res.status(200).json({ subscriptions });
    } catch (error) {
      res.status(500).json({ error: "Error fetching subscriptions" });
    }
  }

  // Get a subscription by ID
  public async getSubscriptionById(req: Request, res: Response) {
    try {
      const { id: pk } = req.params;
      const subscription = await Subscription.findOne({
        where: { id: pk },
        include: [Client, Vehicle], // Include client and vehicles for the subscription
      });

      if (subscription) {
        res.status(200).json(subscription);
      } else {
        res.status(404).json({ error: "Subscription not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error fetching subscription" });
    }
  }

  // Create a new subscription
  public async createSubscription(req: Request, res: Response) {
  const { client_name, subscription_type, start_date, end_date, amount, access_limit, status, vehicle_plates } = req.body;

  try {
    // Check if the client exists and is of type 'corporate'
    const client = await Client.findOne({
      where: { name: client_name }
    });

    if (!client) {
      return res.status(400).json({ error: "Client does not exist" });
    }

    if (client.client_type !== "corporate") {
      return res.status(400).json({ error: "Only corporate clients can have subscriptions" });
    }

    // Create subscription
    let body: SubscriptionI = {
      client_name,
      subscription_type,
      start_date,
      end_date,
      amount,
      access_limit,
      status: status || 'activo', // default to active if no status is provided
    };

    const newSubscription = await Subscription.create({ ...body });

    // If vehicle plates are provided, associate vehicles with the subscription
    if (vehicle_plates && vehicle_plates.length > 0) {
      const vehicles = await Vehicle.findAll({
        where: {
          plate: { [Op.in]: vehicle_plates }  // Use Op.in to match multiple plates
        }
      });

      // If no vehicles are found for the provided plates, return error
      if (vehicles.length === 0) {
        return res.status(400).json({ error: "No vehicles found for the provided plates" });
      }

      // Creating the relationship in the SubscriptionVehicle table
      for (const vehicle of vehicles) {
        await SubscriptionVehicle.create({
          subscription_id: newSubscription.id,
          vehicle_plate: vehicle.plate,
        });
      }
    }

    res.status(201).json(newSubscription);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
}

  // Update a subscription
  public async updateSubscription(req: Request, res: Response) {
    const { id: pk } = req.params;
    const { client_name, subscription_type, start_date, end_date, amount, access_limit, status, vehicle_plates } = req.body;

    try {
      let body: SubscriptionI = {
        client_name,
        subscription_type,
        start_date,
        end_date,
        amount,
        access_limit,
        status,
      };

      const subscriptionExist = await Subscription.findOne({
        where: { id: pk },
      });

      if (subscriptionExist) {
        await subscriptionExist.update(body);

        // If vehicle plates are provided, update the relationship with vehicles
        if (vehicle_plates && vehicle_plates.length > 0) {
          const vehicles = await Vehicle.findAll({
            where: { plate: vehicle_plates }
          });

          if (vehicles.length === 0) {
            return res.status(400).json({ error: "No vehicles found for the provided plates" });
          }

          // First, delete the old vehicle relationships
          await SubscriptionVehicle.destroy({
            where: { subscription_id: pk }
          });

          // Create new relationships between subscription and vehicles
          for (const vehicle of vehicles) {
            await SubscriptionVehicle.create({
              subscription_id: pk,
              vehicle_plate: vehicle.plate,
            });
          }
        }

        res.status(200).json(subscriptionExist);
      } else {
        res.status(404).json({ error: "Subscription not found" });
      }
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Delete a subscription physically
  public async deleteSubscription(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const subscriptionToDelete = await Subscription.findByPk(id);

      if (subscriptionToDelete) {
        await subscriptionToDelete.destroy();
        res.status(200).json({ message: "Subscription deleted successfully" });
      } else {
        res.status(404).json({ error: "Subscription not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error deleting subscription" });
    }
  }

  // Delete a subscription logically (change status to "cancelado")
  public async cancelSubscription(req: Request, res: Response) {
    try {
      const { id: pk } = req.params;
      const subscriptionToUpdate = await Subscription.findOne({
        where: { id: pk },
      });

      if (subscriptionToUpdate) {
        await subscriptionToUpdate.update({ status: 'cancelado' });
        res.status(200).json({ message: "Subscription canceled" });
      } else {
        res.status(404).json({ error: "Subscription not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error canceling subscription" });
    }
  }
}
