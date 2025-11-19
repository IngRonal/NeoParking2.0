import { Router, Application } from "express";
import { VehicleController } from "../controllers/vehicle.controller";
import { authMiddleware } from "../middleware/auth";

export class VehicleRoutes {
  public vehicleController: VehicleController = new VehicleController();

  public routes(app: Application): void {
    // ================== RUTAS SIN AUTENTICACIÓN ==================
    app.route("/api/vehicles/public")
      .get(this.vehicleController.getAllVehicles)
      .post(this.vehicleController.createVehicle);
    
// GET /api/vehicles/client/:clientName
app.get('/api/vehicles/by-client/:clientName', this.vehicleController.getVehiclesByClient);


    app.route("/api/vehicles/public/:id")
      .get(this.vehicleController.getVehicleById)
      .patch(this.vehicleController.updateVehicle)
      .delete(this.vehicleController.deleteVehicle);

    app.route("/api/vehicles/public/:id/logic")
      .delete(this.vehicleController.deleteVehicleAdv);

    // ================== RUTAS CON AUTENTICACIÓN ==================
    app.route("/api/vehicles")
      .get(authMiddleware, this.vehicleController.getAllVehicles)
      .post(authMiddleware, this.vehicleController.createVehicle);

    app.route("/api/vehicles/:id")
      .get(authMiddleware, this.vehicleController.getVehicleById)
      .patch(authMiddleware, this.vehicleController.updateVehicle)
      .delete(authMiddleware, this.vehicleController.deleteVehicle);

    app.route("/api/vehicles/:id/logic")
      .delete(authMiddleware, this.vehicleController.deleteVehicleAdv);
  }
}
