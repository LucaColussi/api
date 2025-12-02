import BaseRoute from './base';
import TicketController from '../controllers/ticket.controller';
import {auth} from "../middlewares/auth.middleware";
import {UserRole} from "../dtos/user.dto";
import {Request, Router} from "express";
import {FindManyOptions} from "typeorm/find-options/FindManyOptions";
import FlightController from "../controllers/flight.controller";
import Ticket from "../entities/ticket.entity";
import TicketTypeController from "../controllers/tickettype.controller";
import {data} from "../dtos/data.dto";
import {merge} from "../utils/objectMerge.util";
import {IsNull, Not} from "typeorm";

export default class TicketRoute extends BaseRoute {
    static controller = TicketController;
    static route = '/ticket';

    static parseGetAll(req: Request): FindManyOptions {
        const args = super.parseGetAll(req);
        const flight = req.params.flight;
        args.where = {};
        if (req.params.type) args.where = {type: {id: req.params.type}};
        else args.where = {type: {flight: {[FlightController.pk]: flight}}};
        if (req.user?.role === UserRole.airline) {
            merge(args.where, {
                type: {flight: {aircraft: {airline: {id: req.user!.id}}}}
            });
            let sold = req.query.sold as string;
            if (sold) {
                sold = sold.toLowerCase();
                if (sold === 'true') {
                    args.where.deleted_at = Not(IsNull());
                    args.withDeleted = true;
                } else if (sold === 'false') {
                    args.withDeleted = false;
                }
            }
        }
        return args;
    }

    static override getOneCondition(req: Request) {
        const args: data = super.getOneCondition(req);
        if (req.method === 'GET') args.withDeleted = true;
        else if (req.user?.role === UserRole.airline) {
            args.where = {
                ...args.where,
                type: {flight: {aircraft: {airline: {id: req.user.id}}}}
            };
        }
        return args;
    }

    static override async insertGuard(req: Request) {
        const data = Object.assign(new Ticket(), req.body);
        const ticket_type = await TicketTypeController.getOne({
            where: {
                [TicketTypeController.pk]: data.type,
                flight: {aircraft: {airline: {id: req.user!.id}}}
            }
        });
        if (!ticket_type) return null;
        return data;
    }

    static override async updateGuard(req: Request) {
        const data = await super.updateGuard(req);
        if (data.type) {
            const ticket_type = await TicketTypeController.getOne({
                where: {[TicketTypeController.pk]: data.type, flight: {aircraft: {airline: {id: req.user!.id}}}}
            });
            if (!ticket_type) return null;
        }
        return data;
    }

    static setRoutes(router: Router) {
        /**
         * @openapi
         * /tickets/{flight}:
         *   parameters:
         *     - in: path
         *       name: flight
         *       schema:
         *         type: string
         *       required: true
         *       description: Flight ID
         *     - in: query
         *       name: sold
         *       schema:
         *         type: boolean
         *       description: Get only sold tickets or only unsold
         *   get:
         *     summary: Get all tickets for a flight
         *     tags: [Ticket]
         *     parameters:
         *       - $ref: '#/components/parameters/skip'
         *       - $ref: '#/components/parameters/limit'
         *       - $ref: '#/components/parameters/sort'
         *       - $ref: '#/components/parameters/order'
         *     responses:
         *       200:
         *         description: List of tickets
         *         content:
         *           application/json:
         *             schema:
         *               type: array
         *               items:
         *                 $ref: '#/components/schemas/Ticket'
         *   head:
         *     summary: Get ticket count
         *     tags: [Ticket]
         *     responses:
         *       200:
         *         description: Returns count in Total-Items header
         *         headers:
         *           Total-Items:
         *             schema:
         *               type: integer
         *             description: Total number of tickets
         */
        router.route(`${this.route}s/:flight`).get(this.getAll.bind(this));
        /**
         * @openapi
         * /tickets/{flight}/{type}:
         *   get:
         *     summary: Get all tickets for a flight and ticket-type
         *     tags: [Ticket]
         *     parameters:
         *       - in: path
         *         name: flight
         *         schema:
         *           type: string
         *         required: true
         *         description: Flight ID
         *       - in: path
         *         name: type
         *         schema:
         *           type: integer
         *         required: true
         *         description: Ticket-type ID
         *     responses:
         *       200:
         *         description: List of tickets
         *         content:
         *           application/json:
         *             schema:
         *               type: array
         *               items:
         *                 $ref: '#/components/schemas/Ticket'
         */
        router.route(`${this.route}s/:flight/:type`).get(this.getAll.bind(this));
        /**
         * @openapi
         * /ticket/{id}:
         *   get:
         *     summary: Get a specific ticket by ID
         *     tags: [Ticket]
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Ticket ID
         *     responses:
         *       200:
         *         description: Ticket details
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Ticket'
         *       404:
         *         description: Ticket not found
         */
        router.route(`${this.route}/:id`).get(this.getOne.bind(this));
        /**
         * @openapi
         * /ticket:
         *   post:
         *     summary: Create a new ticket
         *     tags: [Ticket]
         *     security:
         *       - bearerAuth: []
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/Ticket'
         *     responses:
         *       201:
         *         description: Ticket created successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Ticket'
         *       400:
         *         description: Invalid input
         *       401:
         *         description: Unauthorized (requires airline role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       409:
         *         description: Conflict (ticket already exists)
         */
        router.route(this.route).post(auth([UserRole.airline]), this.insert.bind(this));
        /**
         * @openapi
         * /ticket/{id}:
         *   put:
         *     summary: Update an existing ticket
         *     tags: [Ticket]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Ticket ID
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/Ticket'
         *     responses:
         *       200:
         *         description: Ticket updated successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Ticket'
         *       400:
         *         description: Invalid input
         *       401:
         *         description: Unauthorized (requires airline role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Ticket not found
         */
        router.route(`${this.route}/:id`).put(auth([UserRole.airline]), this.update.bind(this));
        /**
         * @openapi
         * /ticket/{id}:
         *   delete:
         *     summary: Delete a ticket
         *     tags: [Ticket]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Ticket ID
         *     responses:
         *       200:
         *         description: Ticket deleted successfully
         *       401:
         *         description: Unauthorized (requires airline or admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Ticket not found
         */
        router.route(`${this.route}/:id`).delete(auth([UserRole.airline, UserRole.admin]), this.remove.bind(this));
    }
}