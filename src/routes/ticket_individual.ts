import { Router, Application } from "express";
import { TicketIndividualController } from "../controllers/ticket_individual";
import { authMiddleware } from "../middleware/auth";

export class TicketIndividualRoutes {
  public ticketIndividualController: TicketIndividualController = new TicketIndividualController();

  public routes(app: Application): void {
    // ================== RUTAS SIN AUTENTICACIÓN ==================
    app.route("/api/tickets/individual/public")
      .get(this.ticketIndividualController.getAllTickets)
      .post(this.ticketIndividualController.createTicket);

    app.route("/api/tickets/individual/public/:id")
      .get(this.ticketIndividualController.getTicketById)
      .patch(this.ticketIndividualController.updateTicket)
      .delete(this.ticketIndividualController.deleteTicket);

    app.route("/api/tickets/individual/public/:id/logic")
      .delete(this.ticketIndividualController.markTicketAsLeft);

    // ================== RUTAS CON AUTENTICACIÓN ==================
    app.route("/api/tickets/individual")
      .get(authMiddleware, this.ticketIndividualController.getAllTickets)
      .post(authMiddleware, this.ticketIndividualController.createTicket);

    app.route("/api/tickets/individual/:id")
      .get(authMiddleware, this.ticketIndividualController.getTicketById)
      .patch(authMiddleware, this.ticketIndividualController.updateTicket)
      .delete(authMiddleware, this.ticketIndividualController.deleteTicket);

    app.route("/api/tickets/individual/:id/logic")
      .delete(authMiddleware, this.ticketIndividualController.markTicketAsLeft);
  }
}
