import { Router, Application } from "express";
import { IncidentController } from "../controllers/incidents.controller";
import { authMiddleware } from "../middleware/auth";

export class IncidentRoutes {
  public incidentController: IncidentController = new IncidentController();

  public routes(app: Application): void {
    // ================== RUTAS SIN AUTENTICACIÓN ==================
    app.route("/api/incidents/public")
      .get(this.incidentController.getAllIncidents)
      .post(this.incidentController.createIncident);

    app.route("/api/incidents/public/:id")
      .get(this.incidentController.getIncidentById)
      .patch(this.incidentController.updateIncident)
      .delete(this.incidentController.deleteIncident);

    app.route("/api/incidents/public/:id/logic")
      .delete(this.incidentController.deleteIncidentLogic);

    // ================== RUTAS CON AUTENTICACIÓN ==================
    app.route("/api/incidents")
      .get(authMiddleware, this.incidentController.getAllIncidents)
      .post(authMiddleware, this.incidentController.createIncident);

    app.route("/api/incidents/:id")
      .get(authMiddleware, this.incidentController.getIncidentById)
      .patch(authMiddleware, this.incidentController.updateIncident)
      .delete(authMiddleware, this.incidentController.deleteIncident);

    app.route("/api/incidents/:id/logic")
      .delete(authMiddleware, this.incidentController.deleteIncidentLogic);
  }
}
