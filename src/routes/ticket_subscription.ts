import { Router, Application } from "express";
import { TicketSubscriptionController } from "../controllers/ticket_subscription.controller";
import { authMiddleware } from "../middleware/auth";

export class TicketSubscriptionRoutes {
  public ticketSubscriptionController: TicketSubscriptionController = new TicketSubscriptionController();

  public routes(app: Application): void {
    // ================== RUTAS SIN AUTENTICACIÓN ==================
    app.route("/api/tickets/subscription/public")
      .get(this.ticketSubscriptionController.getAllTickets)
      .post(this.ticketSubscriptionController.createTicket);

    app.route("/api/tickets/subscription/public/:id")
      .get(this.ticketSubscriptionController.getTicketById)
      .patch(this.ticketSubscriptionController.updateTicket)
      .delete(this.ticketSubscriptionController.deleteTicket);

    app.route("/api/tickets/subscription/public/:id/logic")
      .delete(this.ticketSubscriptionController.markTicketAsLeft);

    // ================== RUTAS CON AUTENTICACIÓN ==================
    app.route("/api/tickets/subscription")
      .get(authMiddleware, this.ticketSubscriptionController.getAllTickets)
      .post(authMiddleware, this.ticketSubscriptionController.createTicket);

    app.route("/api/tickets/subscription/:id")
      .get(authMiddleware, this.ticketSubscriptionController.getTicketById)
      .patch(authMiddleware, this.ticketSubscriptionController.updateTicket)
      .delete(authMiddleware, this.ticketSubscriptionController.deleteTicket);

    app.route("/api/tickets/subscription/:id/logic")
      .delete(authMiddleware, this.ticketSubscriptionController.markTicketAsLeft);
  }
}
