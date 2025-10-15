import { Router, Application } from "express";
import { TariffController } from "../controllers/tariff.controller";
import { authMiddleware } from "../middleware/auth";

export class TariffRoutes {
  public tariffController: TariffController = new TariffController();

  public routes(app: Application): void {
    // ================== RUTAS SIN AUTENTICACIÓN ==================
    app.route("/api/tariffs/public")
      .get(this.tariffController.getAllTariffs)
      .post(this.tariffController.createTariff);

    app.route("/api/tariffs/public/:id")
      .get(this.tariffController.getTariffById)
      .patch(this.tariffController.updateTariff)
      .delete(this.tariffController.deleteTariff);

    app.route("/api/tariffs/public/:id/logic")
      .delete(this.tariffController.deleteTariffAdv);

    // ================== RUTAS CON AUTENTICACIÓN ==================
    app.route("/api/tariffs")
      .get(authMiddleware, this.tariffController.getAllTariffs)
      .post(authMiddleware, this.tariffController.createTariff);

    app.route("/api/tariffs/:id")
      .get(authMiddleware, this.tariffController.getTariffById)
      .patch(authMiddleware, this.tariffController.updateTariff)
      .delete(authMiddleware, this.tariffController.deleteTariff);

    app.route("/api/tariffs/:id/logic")
      .delete(authMiddleware, this.tariffController.deleteTariffAdv);
  }
}
