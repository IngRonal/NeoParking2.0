import { Routes } from '@angular/router';
import { Login } from './components/auth/login/login';
import { Register } from './components/auth/register/register';
import { AuthGuard } from './guards/authguard';

// Client components
import { Getall as ClientGetall } from './components/Client/getall/getall';
import { Create as ClientCreate } from './components/Client/create/create';
import { Update as ClientUpdate } from './components/Client/update/update';
import { Delete as ClientDelete } from './components/Client/delete/delete';

// Access components
import { Getall as AccessGetall } from './components/access/getall/getall';
import { Create as AccessCreate } from './components/access/create/create';
import { Update as AccessUpdate } from './components/access/update/update';
import { Delete as AccessDelete } from './components/access/delete/delete';

// Deposit components
import { Getall as DepositGetall } from './components/deposit/getall/getall';
import { Create as DepositCreate } from './components/deposit/create/create';
import { Update as DepositUpdate } from './components/deposit/update/update';
import { Delete as DepositDelete } from './components/deposit/delete/delete';

// Incidents components
import { Getall as IncidentsGetall } from './components/incidents/getall/getall';
import { Create as IncidentsCreate } from './components/incidents/create/create';
import { Update as IncidentsUpdate } from './components/incidents/update/update';
import { Delete as IncidentsDelete } from './components/incidents/delete/delete';

// Liquidation components
import { Getall as LiquidationGetall } from './components/liquidation/getall/getall';
import { Create as LiquidationCreate } from './components/liquidation/create/create';
import { Update as LiquidationUpdate } from './components/liquidation/update/update';
import { Delete as LiquidationDelete } from './components/liquidation/delete/delete';

// Parking components
import { GetAll as ParkingGetall } from './components/Parking/getall/getall';
import { Create as ParkingCreate } from './components/Parking/create/create';
import { Update as ParkingUpdate } from './components/Parking/update/update';
import { Delete as ParkingDelete } from './components/Parking/delete/delete';

// Payments components
import { Getall as PaymentsGetall } from './components/Payments/getall/getall';
import { Create as PaymentsCreate } from './components/Payments/create/create';
import { Update as PaymentsUpdate } from './components/Payments/update/update';
import { Delete as PaymentsDelete } from './components/Payments/delete/delete';

// Square components
import { GetAll as SquareGetall } from './components/Square/getall/getall';
import { Create as SquareCreate } from './components/Square/create/create';
import { Update as SquareUpdate } from './components/Square/update/update';
import { Delete as SquareDelete } from './components/Square/delete/delete';

// Subscription components
import { Getall as SubscriptionGetall } from './components/Subscription/getall/getall';
import { Create as SubscriptionCreate } from './components/Subscription/create/create';
import { Update as SubscriptionUpdate } from './components/Subscription/update/update';
import { Delete as SubscriptionDelete } from './components/Subscription/delete/delete';

// Tariff components
import { Getall as TariffGetall } from './components/Tariff/getall/getall';
import { Create as TariffCreate } from './components/Tariff/create/create';
import { Update as TariffUpdate } from './components/Tariff/update/update';
import { Delete as TariffDelete } from './components/Tariff/delete/delete';

// TicketIndividual components
import { Getall as TicketIndividualGetall } from './components/TicketIndividual/getall/getall';
import { Create as TicketIndividualCreate } from './components/TicketIndividual/create/create';
import { Update as TicketIndividualUpdate } from './components/TicketIndividual/update/update';
import { Delete as TicketIndividualDelete } from './components/TicketIndividual/delete/delete';

// TicketSubscription components
import { Getall as TicketSubscriptionGetall } from './components/TicketSubscription/getall/getall';
import { Create as TicketSubscriptionCreate } from './components/TicketSubscription/create/create';
import { Update as TicketSubscriptionUpdate } from './components/TicketSubscription/update/update';
import { Delete as TicketSubscriptionDelete } from './components/TicketSubscription/delete/delete';

// Vehicle components
import { Getall as VehicleGetall } from './components/Vehicle/getall/getall';
import { Create as VehicleCreate } from './components/Vehicle/create/create';
import { Update as VehicleUpdate } from './components/Vehicle/update/update';
import { Delete as VehicleDelete } from './components/Vehicle/delete/delete';

export const routes: Routes = [

     { 
        path: '', 
        redirectTo: '/login', 
        pathMatch: 'full' 
    },
    {
        path: "login",
        component: Login
    },
    {
        path: "register",
        component: Register
    },

    // Clients
    { path: 'clients', component: ClientGetall, canActivate: [AuthGuard] },
    { path: 'clients/new', component: ClientCreate, canActivate: [AuthGuard] },
    { path: 'clients/edit/:id', component: ClientUpdate, canActivate: [AuthGuard] },
    { path: 'clients/delete/:id', component: ClientDelete, canActivate: [AuthGuard] },

    // Access
    { path: 'access', component: AccessGetall, canActivate: [AuthGuard] },
    { path: 'access/new', component: AccessCreate, canActivate: [AuthGuard] },
    { path: 'access/edit/:id', component: AccessUpdate, canActivate: [AuthGuard] },
    { path: 'access/delete/:id', component: AccessDelete, canActivate: [AuthGuard] },

    // Deposit
    { path: 'deposit', component: DepositGetall, canActivate: [AuthGuard] },
    { path: 'deposit/new', component: DepositCreate, canActivate: [AuthGuard] },
    { path: 'deposit/edit/:id', component: DepositUpdate, canActivate: [AuthGuard] },
    { path: 'deposit/delete/:id', component: DepositDelete, canActivate: [AuthGuard] },

    // Incidents
    { path: 'incidents', component: IncidentsGetall, canActivate: [AuthGuard] },
    { path: 'incidents/new', component: IncidentsCreate, canActivate: [AuthGuard] },
    { path: 'incidents/edit/:id', component: IncidentsUpdate, canActivate: [AuthGuard] },
    { path: 'incidents/delete/:id', component: IncidentsDelete, canActivate: [AuthGuard] },

    // Liquidation
    { path: 'liquidation', component: LiquidationGetall, canActivate: [AuthGuard] },
    { path: 'liquidation/new', component: LiquidationCreate, canActivate: [AuthGuard] },
    { path: 'liquidation/edit/:id', component: LiquidationUpdate, canActivate: [AuthGuard] },
    { path: 'liquidation/delete/:id', component: LiquidationDelete, canActivate: [AuthGuard] },

    // Parking
    { path: 'parking', component: ParkingGetall, canActivate: [AuthGuard] },
    { path: 'parking/new', component: ParkingCreate, canActivate: [AuthGuard] },
    { path: 'parking/edit/:id', component: ParkingUpdate, canActivate: [AuthGuard] },
    { path: 'parking/delete/:id', component: ParkingDelete, canActivate: [AuthGuard] },

    // Payments
    { path: 'payments', component: PaymentsGetall, canActivate: [AuthGuard] },
    { path: 'payments/new', component: PaymentsCreate, canActivate: [AuthGuard] },
    { path: 'payments/edit/:id', component: PaymentsUpdate, canActivate: [AuthGuard] },
    { path: 'payments/delete/:id', component: PaymentsDelete, canActivate: [AuthGuard] },

    // Square
    { path: 'square', component: SquareGetall, canActivate: [AuthGuard] },
    { path: 'square/new', component: SquareCreate, canActivate: [AuthGuard] },
    { path: 'square/edit/:id', component: SquareUpdate, canActivate: [AuthGuard] },
    { path: 'square/delete/:id', component: SquareDelete, canActivate: [AuthGuard] },

    // Subscription
    { path: 'subscription', component: SubscriptionGetall, canActivate: [AuthGuard] },
    { path: 'subscription/new', component: SubscriptionCreate, canActivate: [AuthGuard] },
    { path: 'subscription/edit/:id', component: SubscriptionUpdate, canActivate: [AuthGuard] },
    { path: 'subscription/delete/:id', component: SubscriptionDelete, canActivate: [AuthGuard] },

    // Tariff
    { path: 'tariff', component: TariffGetall, canActivate: [AuthGuard] },
    { path: 'tariff/new', component: TariffCreate, canActivate: [AuthGuard] },
    { path: 'tariff/edit/:id', component: TariffUpdate, canActivate: [AuthGuard] },
    { path: 'tariff/delete/:id', component: TariffDelete, canActivate: [AuthGuard] },

    // TicketIndividual
    { path: 'ticketindividual', component: TicketIndividualGetall, canActivate: [AuthGuard] },
    { path: 'ticketindividual/new', component: TicketIndividualCreate, canActivate: [AuthGuard] },
    { path: 'ticketindividual/edit/:id', component: TicketIndividualUpdate, canActivate: [AuthGuard] },
    { path: 'ticketindividual/delete/:id', component: TicketIndividualDelete, canActivate: [AuthGuard] },

    // TicketSubscription
    { path: 'ticketsubscription', component: TicketSubscriptionGetall, canActivate: [AuthGuard] },
    { path: 'ticketsubscription/new', component: TicketSubscriptionCreate, canActivate: [AuthGuard] },
    { path: 'ticketsubscription/edit/:id', component: TicketSubscriptionUpdate, canActivate: [AuthGuard] },
    { path: 'ticketsubscription/delete/:id', component: TicketSubscriptionDelete, canActivate: [AuthGuard] },

    // Vehicle
    { path: 'vehicle', component: VehicleGetall, canActivate: [AuthGuard] },
    { path: 'vehicle/new', component: VehicleCreate, canActivate: [AuthGuard] },
    { path: 'vehicle/edit/:id', component: VehicleUpdate, canActivate: [AuthGuard] },
    { path: 'vehicle/delete/:id', component: VehicleDelete, canActivate: [AuthGuard] },

     {
        path: "**",
        redirectTo: "/login",
        pathMatch: "full"
    }

];
