import BaseRoute from './base';
import FlightController from '../controllers/flight.controller';
import {Request, Response, Router} from "express";
import {HttpStatusCode} from "../utils/httpStatusCode";
import {FlightSearch} from "../dtos/flight.dto";
import {auth} from "../middlewares/auth.middleware";
import {UserRole} from "../dtos/user.dto";
import Flight from "../entities/flight.entity";
import AircraftController from "../controllers/aircraft.controller";
import {LessThanOrEqual, MoreThanOrEqual} from "typeorm";
import TicketType from "../entities/tickettype.entity";

export default class FlightRoute extends BaseRoute {
    static controller = FlightController;
    static route = '/flight';

    static override parseGetAll(req: Request) {
        const args = super.parseGetAll(req);
        const started = req.query.started as string;
        const flying = req.query.flying as string;
        args.where = {};
        const now = (new Date()).toISOString();
        if (started === 'true') args.where.departure_time = LessThanOrEqual(now);
        if (started === 'false') args.where.departure_time = MoreThanOrEqual(now);
        if (flying === 'true') {
            args.where.departure_time = LessThanOrEqual(now);
            args.where.arrival_time = MoreThanOrEqual(now);
        }
        if (req.user?.role === UserRole.airline) args.where.aircraft = {airline: {id: req.user.id}};
        args.relations = ['aircraft', 'route'];
        return args;
    }

    static override getOneCondition(req: Request) {
        const args = super.getOneCondition(req);
        if (req.method === 'GET') args['relations'] = ['ticket_types', 'route', 'aircraft'];
        else if (req.user?.role === UserRole.airline)
            args.where = {...args.where, aircraft: {airline: {id: req.user.id}}};
        return args;
    }

    static override async insertGuard(req: Request) {
        const data = Object.assign(new Flight(), req.body);
        const aircraft = await AircraftController.getOne({
            where: {[AircraftController.pk]: data.aircraft, airline: {id: req.user!.id}}
        });
        if (!aircraft) return null;
        data.ticket_types.map((tt: TicketType) => {
            tt.flight = data.id;
            return tt;
        })
        return data;
    }

    static override async updateGuard(req: Request) {
        const data = await super.updateGuard(req);
        if (data.aircraft) {
            const aircraft = await AircraftController.getOne({
                where: {[AircraftController.pk]: data.aircraft, airline: {id: req.user!.id}}
            });
            if (!aircraft) return null;
        }
        return data;
    }

    static async search(req: Request, res: Response) {
        try {
            let sdate: Date = new Date();
            if (req.query.startDate) sdate = new Date(req.query.startDate as string);
            let adate: Date = new Date(sdate.getTime() + 7 * 24 * 3600 * 1000);
            if (req.query.endDate) adate = new Date(req.query.endDate as string);
            let tickets = 1;
            if (req.query.tickets) tickets = parseInt(req.query.tickets as string);
            if (sdate >= adate) return res.status(400).json({error: 'invalid date range'});
            let maxPrice = 1000;
            if (req.query.maxPrice) maxPrice = parseFloat(req.query.maxPrice as string);
            let sort = (req.query.sort as string ?? 'price').toLowerCase();
            let order = (req.query.order as string ?? 'ASC').toUpperCase();
            const gap = parseInt(req.query.gap as string ?? '0') || 0;
            const limit = parseInt(req.query.limit as string ?? '20') || 20;
            const skip = parseInt(req.query.skip as string ?? '0') || 0;

            const args = new FlightSearch({
                source: req.params.src as string,
                destination: req.params.dst as string,
                startDate: sdate,
                endDate: adate,
                amount: tickets,
                maxPrice: maxPrice,
                gap: gap,
                sort: (sort as 'price' | 'departure' | 'arrival' | 'time'),
                order: (order as 'ASC' | 'DESC'),
                limit: limit,
                skip: skip,
            });

            const data = await this.controller.search(args);
            return res.status(HttpStatusCode.OK).json(data);
        } catch (error) {
            return res.status(HttpStatusCode.BadRequest).json({error: 'Failed to get flight data'});
        }
    }

    static setRoutes(router: Router) {
        /**
         * @openapi
         * /flights:
         *   get:
         *     summary: Get all flights
         *     tags: [Flight]
         *     parameters:
         *       - $ref: '#/components/parameters/skip'
         *       - $ref: '#/components/parameters/limit'
         *       - $ref: '#/components/parameters/sort'
         *       - $ref: '#/components/parameters/order'
         *       - name: started
         *         in: query
         *         schema:
         *           type: boolean
         *         description: Filter by started flights
         *       - name: flying
         *         in: query
         *         schema:
         *           type: boolean
         *         description: Filter by currently flying flights
         *     responses:
         *       200:
         *         description: List of flights
         *         content:
         *           application/json:
         *             schema:
         *               type: array
         *               items:
         *                 $ref: '#/components/schemas/Flight'
         *   head:
         *     summary: Get flight count
         *     tags: [Flight]
         *     responses:
         *       200:
         *         description: Returns count in Total-Items header
         *         headers:
         *           Total-Items:
         *             schema:
         *               type: integer
         *             description: Total number of flights
         */
        router.route(`${this.route}s`).get(this.getAll.bind(this));
        /**
         * @openapi
         * /flight:
         *   post:
         *     summary: Create a new flight
         *     tags: [Flight]
         *     security:
         *       - bearerAuth: []
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/Flight'
         *     responses:
         *       201:
         *         description: Flight created successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Flight'
         *       400:
         *         description: Invalid input
         *       401:
         *         description: Unauthorized (requires airline role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       409:
         *         description: Conflict (flight already exists)
         */
        router.route(this.route).post(auth([UserRole.airline]), this.insert.bind(this));
        /**
         * @openapi
         * /flight/{id}:
         *   get:
         *     summary: Get a specific flight by ID
         *     tags: [Flight]
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: string
         *         required: true
         *         description: Flight ID
         *     responses:
         *       200:
         *         description: Flight details
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Flight'
         *       404:
         *         description: Flight not found
         */
        router.route(`${this.route}/:id`).get(this.getOne.bind(this));
        /**
         * @openapi
         * /flight/{id}:
         *   put:
         *     summary: Update an existing flight
         *     tags: [Flight]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: string
         *         required: true
         *         description: Flight ID
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/Flight'
         *     responses:
         *       200:
         *         description: Flight updated successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Flight'
         *       400:
         *         description: Invalid input
         *       401:
         *         description: Unauthorized (requires airline role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Flight not found
         */
        router.route(`${this.route}/:id`).put(auth([UserRole.airline]), this.update.bind(this));
        /**
         * @openapi
         * /flight/{id}:
         *   delete:
         *     summary: Delete a flight
         *     tags: [Flight]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: string
         *         required: true
         *         description: Flight ID
         *     responses:
         *       200:
         *         description: Flight deleted successfully
         *       401:
         *         description: Unauthorized (requires airline or admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Flight not found
         */
        router.route(`${this.route}/:id`).delete(auth([UserRole.airline, UserRole.admin]), this.remove.bind(this));
        /**
         * @openapi
         * /flight/{sourceICAO}/{destinationICAO}:
         *   get:
         *     summary: Search flights by source and destination
         *     tags: [Flight]
         *     parameters:
         *       - in: path
         *         name: sourceICAO
         *         schema:
         *           type: string
         *         required: true
         *         description: Source airport ICAO code
         *       - in: path
         *         name: destinationICAO
         *         schema:
         *           type: string
         *         required: true
         *         description: Destination airport ICAO code
         *       - name: startDate
         *         in: query
         *         schema:
         *           type: string
         *           format: date-time
         *         description: Start date for search
         *       - name: endDate
         *         in: query
         *         schema:
         *           type: string
         *           format: date-time
         *         description: End date for search
         *       - name: tickets
         *         in: query
         *         schema:
         *           type: integer
         *           default: 1
         *         description: Number of tickets
         *       - name: maxPrice
         *         in: query
         *         schema:
         *           type: number
         *           default: 1000
         *         description: Maximum ticket price
         *       - name: gap
         *         in: query
         *         schema:
         *           type: number
         *           default: 0
         *         description: Minimum difference in minutes between the second and the first flight
         *       - name: sort
         *         in: query
         *         schema:
         *           type: string
         *           enum: [price, arrival, departure, time]
         *           default: price
         *         description: Sort by price of the ticket, arrival time, departure time or flight duration
         *       - name: order
         *         in: query
         *         schema:
         *           type: string
         *           enum: [asc, desc]
         *           default: asc
         *         description: Sort order
         *     responses:
         *       200:
         *         description: List of matching flights
         *         content:
         *           application/json:
         *             schema:
         *               type: object
         *               properties:
         *                 direct:
         *                   type: array
         *                   items:
         *                     type: object
         *                     properties:
         *                       flight_id:
         *                         type: string
         *                       flight_departure_time:
         *                         type: string
         *                         format: date-time
         *                       flight_arrival_time:
         *                         type: string
         *                         format: date-time
         *                       flight_route_id:
         *                         type: integer
         *                       flight_aircraft_id:
         *                         type: string
         *                       min_price:
         *                         type: number
         *                         format: float
         *                 connecting:
         *                   type: array
         *                   items:
         *                     type: object
         *                     properties:
         *                       f1_id:
         *                         type: string
         *                       f1_departure_time:
         *                         type: string
         *                         format: date-time
         *                       f1_arrival_time:
         *                         type: string
         *                         format: date-time
         *                       f1_route_id:
         *                         type: integer
         *                       f1_aircraft_id:
         *                         type: string
         *                       r1_id:
         *                         type: integer
         *                       r1_source_airport_id:
         *                         type: string
         *                       r1_destination_airport_id:
         *                         type: string
         *                       f2_id:
         *                         type: string
         *                       f2_departure_time:
         *                         type: string
         *                         format: date-time
         *                       f2_arrival_time:
         *                         type: string
         *                         format: date-time
         *                       f2_route_id:
         *                         type: integer
         *                       f2_aircraft_id:
         *                         type: string
         *                       r2_id:
         *                         type: integer
         *                       r2_source_airport_id:
         *                         type: string
         *                       r2_destination_airport_id:
         *                         type: string
         *                       min_price:
         *                         type: number
         *                         format: float
         *       400:
         *         description: Invalid search parameters
         */
        router.route(`${this.route}/:src/:dst`).get(this.search.bind(this));
    }
}
