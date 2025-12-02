import {AppDataSource, connectDB, disconnectDB} from '../config/db';

import Airline from '../entities/airline.entity';
import Airport from '../entities/airport.entity';
import Aircraft from '../entities/aircraft.entity';
import Flight from '../entities/flight.entity';
import Booking from "../entities/booking.entity";
import Passenger from "../entities/passenger.entity";
import Ticket from "../entities/ticket.entity";
import Extra from "../entities/extra.entity";
import Route from "../entities/route.entity";
import TicketType from "../entities/tickettype.entity";
import Admin from "../entities/admin.entity";

(async () => {
    await connectDB();

    await AppDataSource.getRepository(Admin).query('TRUNCATE TABLE admin RESTART IDENTITY CASCADE;');
    await AppDataSource.getRepository(Airline).query('TRUNCATE TABLE airline RESTART IDENTITY CASCADE;');
    await AppDataSource.getRepository(Airport).query('TRUNCATE TABLE airport RESTART IDENTITY CASCADE;');
    await AppDataSource.getRepository(Aircraft).query('TRUNCATE TABLE aircraft RESTART IDENTITY CASCADE;');
    await AppDataSource.getRepository(Flight).query('TRUNCATE TABLE flight RESTART IDENTITY CASCADE;');
    await AppDataSource.getRepository(Booking).query('TRUNCATE TABLE booking RESTART IDENTITY CASCADE;');
    await AppDataSource.getRepository(Passenger).query('TRUNCATE TABLE passenger RESTART IDENTITY CASCADE;');
    await AppDataSource.getRepository(Ticket).query('TRUNCATE TABLE ticket RESTART IDENTITY CASCADE;');
    await AppDataSource.getRepository(Extra).query('TRUNCATE TABLE extra RESTART IDENTITY CASCADE;');
    await AppDataSource.getRepository(Route).query('TRUNCATE TABLE route RESTART IDENTITY CASCADE;');
    await AppDataSource.getRepository(TicketType).query('TRUNCATE TABLE ticket_type RESTART IDENTITY CASCADE;');

    await disconnectDB();
    console.log('Deleted everything :)');
})();
