import { Router } from "express";
import { ClientRoutes } from "./client";
import { IncidentRoutes } from "./incident";
import { AccessRoutes } from "./access";
import { PaymentRoutes } from "./payments";
import { AbonoRoutes } from "./deposit";
import { TicketIndividualRoutes } from "./ticket_individual";
import { TicketSubscriptionRoutes } from "./ticket_subscription";
import { SubscriptionRoutes } from "./subscription";
import { VehicleRoutes } from "./vehicle";
import { ParkingLotRoutes } from "./parking";
import { LiquidationRoutes } from "./liquidation";
import { SquareRoutes } from "./square";
import { TariffRoutes } from "./tariff";
import { UserRoutes } from "./authorization/user";
import { RoleRoutes } from "./authorization/role";
import { RoleUserRoutes } from "./authorization/role_user";
import { RefreshTokenRoutes } from "./authorization/refresh_token";
import { ResourceRoutes } from "./authorization/resource"; // Import ResourceRoutes
import { ResourceRoleRoutes } from "./authorization/resourceRole"; // Import ResourceRoleRoutes

import { AuthRoutes } from "./authorization/auth"; // Add this import


export class Routes {
  public clientRoutes: ClientRoutes = new ClientRoutes();
    public incidentRoutes: IncidentRoutes = new IncidentRoutes();
    public accessRoutes: AccessRoutes = new AccessRoutes();
    public paymentRoutes: PaymentRoutes = new PaymentRoutes();
    public abonoRoutes: AbonoRoutes = new AbonoRoutes();
    public ticketIndividualRoutes: TicketIndividualRoutes = new TicketIndividualRoutes();
    public ticketSubscriptionRoutes: TicketSubscriptionRoutes = new TicketSubscriptionRoutes();
    public subscriptionRoutes: SubscriptionRoutes = new SubscriptionRoutes();
    public vehicleRoutes: VehicleRoutes = new VehicleRoutes();
    public parkingLotRoutes: ParkingLotRoutes = new ParkingLotRoutes();
    public liquidationRoutes: LiquidationRoutes = new LiquidationRoutes();
    public squareRoutes: SquareRoutes = new SquareRoutes();
    public tariffRoutes: TariffRoutes = new TariffRoutes();
    public userRoutes: UserRoutes = new UserRoutes();
    public roleRoutes: RoleRoutes = new RoleRoutes();
    public roleUserRoutes: RoleUserRoutes = new RoleUserRoutes();
    public refreshTokenRoutes: RefreshTokenRoutes = new RefreshTokenRoutes();
    public resourceRoutes: ResourceRoutes = new ResourceRoutes();
    public resourceRoleRoutes: ResourceRoleRoutes = new ResourceRoleRoutes();
    public authRoutes: AuthRoutes = new AuthRoutes(); // Add this line

}