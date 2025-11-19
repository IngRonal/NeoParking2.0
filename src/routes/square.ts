import { Router, Application } from "express";
import { SquareController } from "../controllers/square.controller";
import { authMiddleware } from "../middleware/auth";

export class SquareRoutes {
  public squareController: SquareController = new SquareController();

  public routes(app: Application): void {
    // ================== RUTAS SIN AUTENTICACIÓN ==================
    app.route("/api/squares/public")
      .get(this.squareController.getAllSquares)
      .post(this.squareController.createSquare);

    app.route("/api/squares/public/:id")
      .get(this.squareController.getSquareById)
      .patch(this.squareController.updateSquare)
      .delete(this.squareController.deleteSquare);

    app.route("/api/squares/public/:id/logic")
      .delete(this.squareController.deleteSquareAdv);

    // ================== RUTAS CON AUTENTICACIÓN ==================
    app.route("/api/squares")
      .get(authMiddleware, this.squareController.getAllSquares)
      .post(authMiddleware, this.squareController.createSquare);

    app.route("/api/squares/:id")
      .get(authMiddleware, this.squareController.getSquareById)
      .patch(authMiddleware, this.squareController.updateSquare)
      .delete(authMiddleware, this.squareController.deleteSquare);

    app.route("/api/squares/:id/logic")
      .delete(authMiddleware, this.squareController.deleteSquareAdv);
    
      app.route("/api/squares/by-parking-lot/:parkingLotName")
   .get(this.squareController.getSquaresByParkingLot);

  }
}
