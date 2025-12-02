import fs from 'fs';
import {connectDB, disconnectDB} from '../config/db';
import PassengerController from "../controllers/passenger.controller";
import AirlineController from "../controllers/airline.controller";
import AirportController from "../controllers/airport.controller";
import AircraftController from "../controllers/aircraft.controller";
import FlightController from "../controllers/flight.controller";
import TicketController from "../controllers/ticket.controller";
import BookingController from "../controllers/booking.controller";
import ExtraController from "../controllers/extra.controller";
import Extra from "../entities/extra.entity";
import RouteController from "../controllers/route.controller";

const path = './src/data/';

function splitmix32(a: number) {
    return function() {
        a |= 0;
        a = a + 0x9e3779b9 | 0;
        let t = a ^ a >>> 16;
        t = Math.imul(t, 0x21f0aaad);
        t = t ^ t >>> 15;
        t = Math.imul(t, 0x735a2d97);
        return ((t = t ^ t >>> 15) >>> 0) / 4294967296;
    }
}

const SEED = 12345;
const random = splitmix32(SEED);

function getRandom(list: any[]): any {
    return list[Math.floor(random() * list.length)];
}

async function insertUsers() {
    if (await PassengerController.getCount() !== 0) return;

    const names = ['Leonardo', 'Francesco', 'Alessandro', 'Lorenzo', 'Mattia', 'Andrea', 'Gabriele', 'Riccardo', 'Edoardo', 'Matteo', 'Giuseppe', 'Antonio', 'Federico', 'Diego', 'Davide', 'Giovanni', 'Christian', 'Pietro', 'Samuele', 'Filippo', 'Sofia', 'Giulia', 'Aurora', 'Alice', 'Ginevra', 'Emma', 'Giorgia', 'Greta', 'Beatrice', 'Anna', 'Martina', 'Chiara', 'Vittoria', 'Sara', 'Matilde', 'Bianca', 'Ludovica', 'Camilla', 'Gaia', 'Alessia'];
    const surnames = ['Rossi', 'Russo', 'Ferrari', 'Esposito', 'Bianchi', 'Romano', 'Colombo', 'Bruno', 'Ricci', 'Marino', 'Costa', 'Franco', 'Gallo', 'Conti', 'Greco', 'Martino', 'Giordano', 'Rizzo', 'Mancini', 'Villa', 'Mauro', 'Lombardi', 'Fontana', 'Barbieri', 'Moretti', 'Bianco', 'Martini', 'Mariani', 'Rinaldi', 'Amato', 'Galli', 'Ferrara', 'Caruso', 'Leone', 'Santoro', 'Longo', 'Conte', 'Sala', 'Martinelli', 'Serra', 'D\'Angelo', 'Dalla', 'Marchetti', 'Marini', 'Fabbri', 'Fiore', 'Ferri', 'Gentile', 'Gatti', 'Palma'];
    const amount = 5000;
    const passengers = new Array(amount);
    for (let i = 1; i <= amount; ++i) {
        passengers[i] = {
            email: `p${i}@a.c`,
            password: 'a',
            tin: `PASSENGER${i.toString().padStart(4, '0')}`,
            name: getRandom(names),
            surname: getRandom(surnames),
        };
    }

    const data = JSON.parse(fs.readFileSync(path + 'airlines.json', 'utf8'));
    const airlines = [];
    for (const icao in data) {
        airlines.push({
            email: `${icao}@a.c`,
            password: 'a',
            icao: icao,
            iata: data[icao]['iata'],
            name: data[icao]['name'],
        });
    }

    await PassengerController.insert(passengers);
    await AirlineController.insert(airlines);
}

async function insertAirportsAircraft() {
    if (await AirportController.getCount() !== 0) return;

    let data = JSON.parse(fs.readFileSync(path + 'airports.json', 'utf8'));

    const airports = [];

    for (const key in data) {
        airports.push({
            icao: key,
            iata: data[key]['iata'],
            name: data[key]['name'],
            city: data[key]['city'],
            state: data[key]['state'],
            latitude: data[key]['latitude'],
            longitude: data[key]['longitude']
        });
    }
    await AirportController.insert(airports)

    if (await AircraftController.getCount() !== 0) return;

    data = JSON.parse(fs.readFileSync(path + 'aircraft.json', 'utf8'));
    const airlines: any = {};
    const aircraft = [];
    for (let key in data) {
        if (!airlines[data[key]['airline']]) {
            airlines[data[key]['airline']] = (await AirlineController.getOne({
                where: {
                    icao: data[key]['airline']
                }
            }));
        }
        aircraft.push(AircraftController.insert({
            icao: key,
            model: data[key]['model'],
            capacity: data[key]['capacity'],
            airline: airlines[data[key]['airline']].id
        }));
    }
    await Promise.all(aircraft);
}

async function insertFlights() {
    if (await FlightController.getCount() !== 0) return;
    const popularAirports = ['KATL', 'OMDB', 'KDFW', 'RJTT', 'EGLL', 'LIMC', 'LIME', 'LTFM', 'EDDF', 'LIRF', 'LFPG', 'LIPZ', 'EGLL', 'LTFM', 'EHAM', 'LEMD', 'UUEE']
    const aircraft: any = (await AircraftController.getAll())[0].map(a => a.icao);
    const airports: any = (await AirportController.getAll())[0].map(a => a.icao);
    const extraName = ['WiFi Access', 'Extra Luggage', 'Beverages', 'Food', 'Travel Kits', 'Power Outlets', 'Travel Insurance', 'Pet Travel', 'Priority Boarding', 'Extra Legroom', 'Pillows', 'Travel Guides', 'Earplugs', 'USB charging ports', 'Headphones', 'Blankets'];
    const flightAmount = 5000;
    const startDate = new Date('2025-09-15T12:00:00.000Z').getTime();
    const dateDiff = new Date('2025-10-01').getTime() - new Date('2025-02-01').getTime();
    const dateMinDiff = new Date('2025-10-01').getTime() - new Date('2025-08-01').getTime();
    const hourDiff = new Date('2025-09-01T15:00:00.000Z').getTime() - new Date('2025-09-01T12:00:00.000Z').getTime();
    const hourMinDiff = new Date('2025-09-01T12:30:00.000Z').getTime() - new Date('2025-09-01T12:00:00.000Z').getTime();
    const extras = [];
    for (let i = 0; i < flightAmount; ++i) {
        const flightAircraft = getRandom(aircraft);
        let sourceAirport = null;
        let destinationAirport = null;
        let airportsList = popularAirports;
        if (random() > 0.9) airportsList = airports;
        sourceAirport = getRandom(airportsList);
        destinationAirport = getRandom(airportsList);
        while (destinationAirport === sourceAirport) {
            destinationAirport = getRandom(airportsList);
        }
        const departureDate = new Date(startDate + (random() * dateDiff) - dateMinDiff);
        const arrivalDate = new Date(departureDate.getTime() + (random() * hourDiff) + hourMinDiff);

        const types = [
            {category: 'first', price: Math.floor(random() * 50 * 100) / 100 + 150},
            {category: 'business', price: Math.floor(random() * 30 * 100) / 100 + 100},
            {category: 'economy', price: Math.floor(random() * 20 * 100) / 100 + 20}
        ];

        const flight = await FlightController.insert({
            id: `${random().toString(36).toUpperCase().substring(2,5)}${i.toString().padStart(4, '0')}`,
            aircraft: flightAircraft,
            departure_time: departureDate,
            arrival_time: arrivalDate,
            route: {
                source_airport_id: sourceAirport,
                destination_airport_id: destinationAirport,
            },
            ticket_types: types
        });

        for (let i = 0; i < 5; ++i) {
            if (random() < 0.3) break;
            extras.push({
                name: getRandom(extraName),
                price: Math.floor((random() * 20 + 5) * 100) / 100,
                flight: flight.id,
            });
        }
    }

    await ExtraController.insert(extras);
}

async function insertTicketsBookings() {
    if (await TicketController.getCount() !== 0) return;
    const dateDiff = new Date('2025-10-01').getTime() - new Date('2025-02-01').getTime();
    const dateMinDiff = new Date('2025-10-01').getTime() - new Date('2025-08-01').getTime();

    const flightAmount = await FlightController.getCount();
    for (let i = 0; i < flightAmount; ++i) {
        let tickets = [];

        const flight = (await FlightController.getAll({
            relations: ['aircraft', 'ticket_types'],
            skip: i,
            take: 1,
        }))[0][0];

        const aircraftCapacity = flight.aircraft.capacity;

        const maxNum = Math.floor(random() * 5 + 10);
        const maxChar = Math.floor(random() * 3 + 4);

        let count = 0;
        for (let c = 0; c < maxChar; ++c) {
            for (let i = 1; i <= maxNum; ++i) {
                tickets.push({
                    seat: `${String.fromCharCode(c + 65)}${i}`,
                    type: flight.ticket_types[Math.floor(i / 4) % 3].id
                });
                if (++count === aircraftCapacity) break;
            }
        }

        tickets = await TicketController.insert(tickets);

        const bookings = [];
        const passengersNumber = await PassengerController.getCount();
        for (const ticket of tickets) {
            if (random() > 0.95) {
                const extras = await ExtraController.getAll({where: {flight: {ticket_types: {tickets: {id: ticket.id}}}}});
                const selected: Extra[] = [];
                if (extras[1] > 0) {
                    for (const extra of extras[0]) {
                        if (random() < 0.8) selected.push(extra);
                    }
                }
                bookings.push(BookingController.insert({
                    ticket: ticket.id,
                    passenger: Math.ceil(random() * passengersNumber),
                    purchase_time: new Date(new Date('2025-09-01T12:00:00.000Z').getTime() + (random() * dateDiff) - dateMinDiff),
                    extras: selected,
                } as any));
            }
        }
        await Promise.all(bookings);
    }
}

async function executeLog(f: Function, message: string) {
    console.time(message);
    await f();
    console.timeLog(message);
}

(async () => {
    await connectDB();

    await executeLog(insertUsers, 'inserted all users');
    await executeLog(insertAirportsAircraft, 'inserted all airports and aircraft');
    await executeLog(insertFlights, 'inserted all flights and ticket types');
    await executeLog(insertTicketsBookings, 'inserted all tickets and bookings');

    await disconnectDB();
    console.log('inserted everything :)');
})();

