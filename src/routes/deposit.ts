import { Router, Application } from "express";
import { AbonoController } from "../controllers/deposit.controller";
import { authMiddleware } from "../middleware/auth";

export class AbonoRoutes {
  public abonoController: AbonoController = new AbonoController();

  public routes(app: Application): void {
    // ================== RUTAS SIN AUTENTICACIÓN ==================
    app.route("/api/abonos/public")
      .get(this.abonoController.getAllAbonos)
      .post(this.abonoController.createAbono);

    app.route("/api/abonos/public/:id")
      .get(this.abonoController.getAbonoById)
      .patch(this.abonoController.updateAbono)
      .delete(this.abonoController.deleteAbono);

    app.route("/api/abonos/public/:id/logic")
      .delete(this.abonoController.cancelAbono);

    // ================== RUTAS CON AUTENTICACIÓN ==================
    app.route("/api/abonos")
      .get(authMiddleware, this.abonoController.getAllAbonos)
      .post(authMiddleware, this.abonoController.createAbono);

    app.route("/api/abonos/:id")
      .get(authMiddleware, this.abonoController.getAbonoById)
      .patch(authMiddleware, this.abonoController.updateAbono)
      .delete(authMiddleware, this.abonoController.deleteAbono);

    app.route("/api/abonos/:id/logic")
      .delete(authMiddleware, this.abonoController.cancelAbono);
  }
}
