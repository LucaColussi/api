import BaseRoute from './base';
import BookingController from '../controllers/booking.controller';
import {Request, Response, Router} from "express";
import {auth} from "../middlewares/auth.middleware";
import {UserRole} from "../dtos/user.dto";
import {HttpStatusCode} from "../utils/httpStatusCode";
import Booking from "../entities/booking.entity";
import {io} from "../app";
import {LessThanOrEqual, MoreThanOrEqual} from 'typeorm';
import {FindManyOptions} from "typeorm/find-options/FindManyOptions";
import FlightController from "../controllers/flight.controller";
import {merge} from "../utils/objectMerge.util";

export default class BookingRoute extends BaseRoute {
    static controller = BookingController;
    static route = '/booking';

    static override parseGetAll(req: Request): FindManyOptions {
        const args = super.parseGetAll(req);
        args.where = {};
        args.withDeleted = true;
        const started = req.query.started as string;
        const now = (new Date()).toISOString();
        if (started === 'true') merge(args.where, {
            ticket: {type: {flight: {departure_time: LessThanOrEqual(now)}}}
        });
        if (started === 'false') merge(args.where, {
            ticket: {type: {flight: {departure_time: MoreThanOrEqual(now)}}}
        });

        if (req.params.flight) merge(args.where, {
            ticket: {type: [{flight: req.params.flight}]}
        });
        switch (req.user!.role) {
            case UserRole.airline:
                merge(args.where, {
                    ticket: {type: {flight: {aircraft: {airline: {id: req.user!.id}}}}}
                });
                args.loadRelationIds = true;
                break;
            case UserRole.passenger:
                args.where['passenger'] = {id: req.user!.id};
                args.relations = ['extras', 'ticket'];
                break;
        }
        return args;
    }

    static override getOneCondition(req: Request) {
        const args: { [key: string]: any } = {where: {[this.controller.pk]: req.params.id}};
        args.relations = [];
        switch (req.user?.role) {
            case UserRole.passenger:
                args.where = {...args.where, passenger: {id: req.user.id}};
                break;
            case UserRole.airline:
                args.where.ticket = {type: {flight: {aircraft: {airline: {id: req.user.id}}}}};
                args.relations.push('passenger');
                break;
        }
        if (req.method === 'GET') {
            args.relations.push('extras', 'ticket');
            args.withDeleted = true;
        }
        return args;
    }

    static override async insertGuard(req: Request) {
        const data = Object.assign(new Booking(), req.body);
        data.passenger = {id: req.user!.id};
        return data;
    }

    static override async insert(req: Request, res: Response) {
        const {ticket} = req.body;
        const result = super.insert(req, res);
        result.then(async res => {
            if (res.statusCode === HttpStatusCode.Created) {
                FlightController.getOne({where: {ticket_types: {tickets: {id: ticket}}}, withDeleted: true}).then(flight => {
                    io.to(flight.id).emit('change', ticket);
                });
            }
        });
        return result;
    }

    static async getRevenue(req: Request, res: Response) {
        try {
            const args: any = {};
            const group = req.query.group;
            if (group === 'true') args.group = true;
            if (req.user?.role === UserRole.airline) args.airline = req.user.id;
            if (req.user?.role === UserRole.passenger) args.passenger = req.user.id;
            const data = await this.controller.getRevenue(args);
            if (!data) return res.sendStatus(HttpStatusCode.NotFound);
            return res.status(HttpStatusCode.OK).json(data);
        } catch (err) {
            return res.status(HttpStatusCode.BadRequest).json({error: (err as Error).message});
        }
    }

    static setRoutes(router: Router) {
        /**
         * @openapi
         * /bookings/revenue:
         *   get:
         *     summary: Get revenue for airline or get expenses for passenger
         *     tags: [Booking]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - name: group
         *         in: query
         *         schema:
         *           type: boolean
         *           default: false
         *         description: Group revenue/expenses by month
         *     responses:
         *       200:
         *         description: List of total per month
         *         content:
         *           application/json:
         *             schema:
         *               type: array
         *               items:
         *                 type: object
         *                 properties:
         *                   total:
         *                     type: number
         *                     format: float
         *                   total_tickets:
         *                     type: number
         *                     format: float
         *                   month:
         *                     type: string
         *                     format: date-time
         *       401:
         *         description: Unauthorized (requires airline or passenger role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         */
        router.route(`${this.route}s/revenue`).get(auth([UserRole.airline, UserRole.passenger]), this.getRevenue.bind(this))
        /**
         * @openapi
         * /bookings:
         *   parameters:
         *     - name: started
         *       in: query
         *       schema:
         *         type: boolean
         *       description: Filter by started flights
         *     - name: flight
         *       in: path
         *       schema:
         *         type: string
         *       description: Flight ID
         *   get:
         *     summary: Get all bookings
         *     tags: [Booking]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - $ref: '#/components/parameters/skip'
         *       - $ref: '#/components/parameters/limit'
         *       - $ref: '#/components/parameters/sort'
         *       - $ref: '#/components/parameters/order'
         *     responses:
         *       200:
         *         description: List of bookings
         *         content:
         *           application/json:
         *             schema:
         *               type: array
         *               items:
         *                 $ref: '#/components/schemas/Booking'
         *       401:
         *         description: Unauthorized
         *   head:
         *     summary: Get bookings count
         *     tags: [Booking]
         *     security:
         *       - bearerAuth: []
         *     responses:
         *       200:
         *         description: Returns count in Total-Items header
         *         headers:
         *           Total-Items:
         *             schema:
         *               type: integer
         *             description: Total number of bookings
         *       401:
         *         description: Unauthorized
         */
        router.route(`${this.route}s`).get(auth([UserRole.airline, UserRole.passenger, UserRole.admin]), this.getAll.bind(this));
        router.route(`${this.route}s/:flight`).get(auth([UserRole.airline, UserRole.passenger, UserRole.admin]), this.getAll.bind(this));
        /**
         * @openapi
         * /booking/{id}:
         *   get:
         *     summary: Get a specific booking by ID
         *     tags: [Booking]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Booking ID
         *     responses:
         *       200:
         *         description: Booking details
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Booking'
         *       401:
         *         description: Unauthorized (requires airline or passenger role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Booking not found
         */
        router.route(`${this.route}/:id`).get(auth([UserRole.airline, UserRole.passenger]), this.getOne.bind(this));
        /**
         * @openapi
         * /booking:
         *   post:
         *     summary: Create a new booking
         *     tags: [Booking]
         *     security:
         *       - bearerAuth: []
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/Booking'
         *     responses:
         *       201:
         *         description: Booking created successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Booking'
         *       400:
         *         description: Invalid input
         *       401:
         *         description: Unauthorized (requires passenger role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         */
        router.route(this.route).post(auth([UserRole.passenger]), this.insert.bind(this));
        /**
         * @openapi
         * /booking/{id}:
         *   delete:
         *     summary: Delete a booking
         *     tags: [Booking]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Booking ID
         *     responses:
         *       200:
         *         description: Booking deleted successfully
         *       401:
         *         description: Unauthorized (requires passenger or admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Booking not found
         */
        router.route(`${this.route}/:id`).delete(auth([UserRole.passenger, UserRole.admin]), this.remove.bind(this));
    }
}