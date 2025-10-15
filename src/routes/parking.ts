import { Router, Application } from "express";
import { ParkingLotController } from "../controllers/parking.controller";
import { authMiddleware } from "../middleware/auth";

export class ParkingLotRoutes {
  public parkingLotController: ParkingLotController = new ParkingLotController();

  public routes(app: Application): void {
    // ================== RUTAS SIN AUTENTICACIÓN ==================
    app.route("/api/parking-lots/public")
      .get(this.parkingLotController.getAllParkingLots)
      .post(this.parkingLotController.createParkingLot);

    app.route("/api/parking-lots/public/:id")
      .get(this.parkingLotController.getParkingLotById)
      .patch(this.parkingLotController.updateParkingLot)
      .delete(this.parkingLotController.deleteParkingLot);

    app.route("/api/parking-lots/public/:id/logic")
      .delete(this.parkingLotController.deleteParkingLotAdv);

    // ================== RUTAS CON AUTENTICACIÓN ==================
    app.route("/api/parking-lots")
      .get(authMiddleware, this.parkingLotController.getAllParkingLots)
      .post(authMiddleware, this.parkingLotController.createParkingLot);

    app.route("/api/parking-lots/:id")
      .get(authMiddleware, this.parkingLotController.getParkingLotById)
      .patch(authMiddleware, this.parkingLotController.updateParkingLot)
      .delete(authMiddleware, this.parkingLotController.deleteParkingLot);

    app.route("/api/parking-lots/:id/logic")
      .delete(authMiddleware, this.parkingLotController.deleteParkingLotAdv);
  }
}
