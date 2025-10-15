import { Request, Response } from "express";
import { Incident, IncidentI } from "../models/incidents";
import { TicketSubscription } from "../models/Ticket_Subscription";
import { TicketIndividual } from "../models/Ticket_individual";
import { Payment } from "../models/Payments";
import { Subscription } from "../models/Subscription";
import { Vehicle } from "../models/Vehicle";
import { Client } from "../models/Client";

export class IncidentController {
  // Get all incidents
  public async getAllIncidents(req: Request, res: Response) {
    try {
      const incidents: IncidentI[] = await Incident.findAll({
        include: [
          { model: TicketSubscription, required: false },
          { model: TicketIndividual, required: false },
          { model: Payment, required: false },
          { model: Subscription, required: false },
          { model: Vehicle, required: false },
          { model: Client, required: false },
        ],
      });
      res.status(200).json({ incidents });
    } catch (error) {
      res.status(500).json({ error: "Error fetching incidents" });
    }
  }

  // Get an incident by ID
  public async getIncidentById(req: Request, res: Response) {
    try {
      const { id: pk } = req.params;
      const incident = await Incident.findOne({
        where: { id: pk },
        include: [
          { model: TicketSubscription, required: false },
          { model: TicketIndividual, required: false },
          { model: Payment, required: false },
          { model: Subscription, required: false },
          { model: Vehicle, required: false },
          { model: Client, required: false },
        ],
      });

      if (incident) {
        res.status(200).json(incident);
      } else {
        res.status(404).json({ error: "Incident not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error fetching incident" });
    }
  }

  // Create a new incident
  public async createIncident(req: Request, res: Response) {
    const {
      incident_type,
      ticket_type,             // "subscription" | "individual"
      ticket_id,
      payment_id,
      subscription_id,
      vehicle_id,
      client_id,
      description,
      incident_date,
      resolution_comments,
      status,
    } = req.body;

    try {
      const newIncident: any = {
        incident_type,
        description,
        incident_date,
        resolution_comments,
        status: status || "pending",
      };

      // Assign the correct ticket field based on ticket_type
      if (incident_type === "ticket") {
        if (!ticket_id || !ticket_type) {
          return res.status(400).json({ error: "Ticket ID and ticket type are required" });
        }

        if (ticket_type === "subscription") {
          newIncident.ticket_id_subscription = ticket_id;
        } else if (ticket_type === "individual") {
          newIncident.ticket_id_individual = ticket_id;
        } else {
          return res.status(400).json({ error: "Invalid ticket type" });
        }
      } else if (incident_type === "payment") {
        newIncident.payment_id = payment_id;
      } else if (incident_type === "subscription") {
        newIncident.subscription_id = subscription_id;
      } else if (incident_type === "vehicle") {
        newIncident.vehicle_id = vehicle_id;
      } else if (incident_type === "client") {
        newIncident.client_id = client_id;
      }

      const incident = await Incident.create(newIncident);
      res.status(201).json(incident);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Update an incident
  public async updateIncident(req: Request, res: Response) {
    const { id: pk } = req.params;
    const {
      incident_type,
      ticket_type,
      ticket_id,
      payment_id,
      subscription_id,
      vehicle_id,
      client_id,
      description,
      incident_date,
      resolution_comments,
      status,
    } = req.body;

    try {
      let updatedData: IncidentI = {
        incident_type,
        description,
        incident_date,
        resolution_comments,
        status,
      };

      // Update ticket fields based on ticket_type
      if (incident_type === "ticket") {
        if (ticket_type === "subscription") {
          updatedData.ticket_id_subscription = ticket_id;
          updatedData.ticket_id_individual = undefined;
        } else if (ticket_type === "individual") {
          updatedData.ticket_id_individual = ticket_id;
          updatedData.ticket_id_subscription = undefined;
        }
      } else if (incident_type === "payment") {
        updatedData.payment_id = payment_id;
      } else if (incident_type === "subscription") {
        updatedData.subscription_id = subscription_id;
      } else if (incident_type === "vehicle") {
        updatedData.vehicle_id = vehicle_id;
      } else if (incident_type === "client") {
        updatedData.client_id = client_id;
      }

      const incidentExist = await Incident.findOne({ where: { id: pk } });
      if (incidentExist) {
        await incidentExist.update(updatedData);
        res.status(200).json(incidentExist);
      } else {
        res.status(404).json({ error: "Incident not found" });
      }
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  }

  // Delete an incident physically
  public async deleteIncident(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const incidentToDelete = await Incident.findByPk(id);
      if (incidentToDelete) {
        await incidentToDelete.destroy();
        res.status(200).json({ message: "Incident deleted successfully" });
      } else {
        res.status(404).json({ error: "Incident not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error deleting incident" });
    }
  }

  // Delete an incident logically
  public async deleteIncidentLogic(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const incidentToUpdate = await Incident.findByPk(id);
      if (incidentToUpdate) {
        await incidentToUpdate.update({ status: "eliminada" }); // Logic delete
        res.status(200).json({ message: "Incident marked as deleted" });
      } else {
        res.status(404).json({ error: "Incident not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Error marking incident as deleted" });
    }
  }
}
