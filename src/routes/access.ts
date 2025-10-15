import { Router, Application } from "express";
import { AccessController } from "../controllers/access.controller";
import { authMiddleware } from "../middleware/auth";

export class AccessRoutes {
  public accessController: AccessController = new AccessController();

  public routes(app: Application): void {
    // ================== RUTAS SIN AUTENTICACIÓN ==================
    app.route("/api/access/public")
      .get(this.accessController.getAllAccesses)
      .post(this.accessController.createAccess);

    app.route("/api/access/public/:id")
      .get(this.accessController.getAccessById)
      .patch(this.accessController.updateAccess)
      .delete(this.accessController.deleteAccess);

    app.route("/api/access/public/:id/logic")
      .delete(this.accessController.deleteAccessLogic);

    // ================== RUTAS CON AUTENTICACIÓN ==================
    app.route("/api/access")
      .get(authMiddleware, this.accessController.getAllAccesses)
      .post(authMiddleware, this.accessController.createAccess);

    app.route("/api/access/:id")
      .get(authMiddleware, this.accessController.getAccessById)
      .patch(authMiddleware, this.accessController.updateAccess)
      .delete(authMiddleware, this.accessController.deleteAccess);

    app.route("/api/access/:id/logic")
      .delete(authMiddleware, this.accessController.deleteAccessLogic);
  }
}
