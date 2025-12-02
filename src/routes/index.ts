import {Application, Request, Response, Router} from 'express';
import {HttpStatusCode} from "../utils/httpStatusCode";
import AuthRoute from "./auth.route";
import AdminRoute from "./admin.route";
import AircraftRoute from "./aircraft.route";
import AirlineRoute from "./airline.route";
import AirportRoute from "./airport.route";
import BookingRoute from "./booking.route";
import ExtraRoute from "./extra.route";
import FlightRoute from "./flight.route";
import PassengerRoute from "./passenger.route";
import TicketRoute from "./ticket.route";
import RouteRoute from "./route.route";
import TicketTypeRoute from "./tickettype.route";

export const setRoutes = (app: Application) => {
    const router = Router();
    AdminRoute.setRoutes(router);
    AircraftRoute.setRoutes(router);
    AirportRoute.setRoutes(router);
    AirlineRoute.setRoutes(router);
    BookingRoute.setRoutes(router);
    ExtraRoute.setRoutes(router);
    FlightRoute.setRoutes(router);
    PassengerRoute.setRoutes(router);
    RouteRoute.setRoutes(router);
    TicketRoute.setRoutes(router);
    TicketTypeRoute.setRoutes(router);

    router.route('/').get((req: Request, res: Response) => res.status(HttpStatusCode.OK).json({
        api_version: "1.0",
        endpoints: ["/aircraft", "/airports", "/airlines", "/bookings", "/extras", "/flights", "/passengers", "/tickets", "/login", "/register", "/register/airline"]
    }));

    AuthRoute.setRoutes(router);

    app.use('/api', router);
}
