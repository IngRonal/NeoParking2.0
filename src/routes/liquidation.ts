import { Router, Application } from "express";
import { LiquidationController } from "../controllers/liquidation.controller";
import { authMiddleware } from "../middleware/auth";

export class LiquidationRoutes {
  public liquidationController: LiquidationController = new LiquidationController();

  public routes(app: Application): void {
    // ================== RUTAS SIN AUTENTICACIÓN ==================
    app.route("/api/liquidations/public")
      .get(this.liquidationController.getAllLiquidations)
      .post(this.liquidationController.createLiquidation);

    app.route("/api/liquidations/public/:id")
      .get(this.liquidationController.getLiquidationById)
      .patch(this.liquidationController.updateLiquidation)
      .delete(this.liquidationController.deleteLiquidation);

    app.route("/api/liquidations/public/:id/logic")
      .delete(this.liquidationController.deleteLiquidationLogic);

    // ================== RUTAS CON AUTENTICACIÓN ==================
    app.route("/api/liquidations")
      .get(authMiddleware, this.liquidationController.getAllLiquidations)
      .post(authMiddleware, this.liquidationController.createLiquidation);

    app.route("/api/liquidations/:id")
      .get(authMiddleware, this.liquidationController.getLiquidationById)
      .patch(authMiddleware, this.liquidationController.updateLiquidation)
      .delete(authMiddleware, this.liquidationController.deleteLiquidation);

    app.route("/api/liquidations/:id/logic")
      .delete(authMiddleware, this.liquidationController.deleteLiquidationLogic);
  }
}
