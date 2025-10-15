import { Router, Application } from "express";
import { SubscriptionController } from "../controllers/subscription.controller";
import { authMiddleware } from "../middleware/auth";

export class SubscriptionRoutes {
  public subscriptionController: SubscriptionController = new SubscriptionController();

  public routes(app: Application): void {
    // ================== RUTAS SIN AUTENTICACIÓN ==================
    app.route("/api/subscriptions/public")
      .get(this.subscriptionController.getAllSubscriptions)
      .post(this.subscriptionController.createSubscription);

    app.route("/api/subscriptions/public/:id")
      .get(this.subscriptionController.getSubscriptionById)
      .patch(this.subscriptionController.updateSubscription)
      .delete(this.subscriptionController.deleteSubscription);

    app.route("/api/subscriptions/public/:id/logic")
      .delete(this.subscriptionController.cancelSubscription);

    // ================== RUTAS CON AUTENTICACIÓN ==================
    app.route("/api/subscriptions")
      .get(authMiddleware, this.subscriptionController.getAllSubscriptions)
      .post(authMiddleware, this.subscriptionController.createSubscription);

    app.route("/api/subscriptions/:id")
      .get(authMiddleware, this.subscriptionController.getSubscriptionById)
      .patch(authMiddleware, this.subscriptionController.updateSubscription)
      .delete(authMiddleware, this.subscriptionController.deleteSubscription);

    app.route("/api/subscriptions/:id/logic")
      .delete(authMiddleware, this.subscriptionController.cancelSubscription);
  }
}
