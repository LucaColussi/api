import BaseRoute from './base';
import TicketTypeController from '../controllers/tickettype.controller';
import {auth} from "../middlewares/auth.middleware";
import {UserRole} from "../dtos/user.dto";
import {Request, Router} from "express";
import {FindManyOptions} from "typeorm/find-options/FindManyOptions";
import FlightController from "../controllers/flight.controller";
import TicketType from "../entities/tickettype.entity";

export default class TicketTypeRoute extends BaseRoute {
    static controller = TicketTypeController;
    static route = '/ticket-type';

    static parseGetAll(req: Request): FindManyOptions {
        const args = super.parseGetAll(req);
        const flight = req.params.flight;
        args.where = {flight: {[FlightController.pk]: flight}};
        return args;
    }

    static override getOneCondition(req: Request) {
        const args: { [key: string]: any } = super.getOneCondition(req);
        if (req.user?.role === UserRole.airline && req.method !== 'GET')
            args.where = {...args.where, flight: {aircraft: {airline: {id: req.user.id}}}};
        return args;
    }

    static override async insertGuard(req: Request) {
        const data = Object.assign(new TicketType(), req.body);
        const flight = await FlightController.getOne({
            where: {[FlightController.pk]: data.flight, aircraft: {airline: {id: req.user!.id}}}
        });
        if (!flight) return null;
        return data;
    }

    static override async updateGuard(req: Request) {
        const data = await super.updateGuard(req);
        if (data.flight) {
            const flight = await FlightController.getOne({
                where: {[FlightController.pk]: data.flight, aircraft: {airline: {id: req.user!.id}}}
            });
            if (!flight) return null;
        }
        return data;
    }

    static setRoutes(router: Router) {
        /**
         * @openapi
         * /ticket-types/{flight}:
         *   parameters:
         *     - in: path
         *       name: flight
         *       schema:
         *         type: string
         *       required: true
         *       description: Flight ID
         *   get:
         *     summary: Get all ticket types for a flight
         *     tags: [TicketType]
         *     parameters:
         *       - $ref: '#/components/parameters/skip'
         *       - $ref: '#/components/parameters/limit'
         *       - $ref: '#/components/parameters/sort'
         *       - $ref: '#/components/parameters/order'
         *     responses:
         *       200:
         *         description: List of ticket types
         *         content:
         *           application/json:
         *             schema:
         *               type: array
         *               items:
         *                 $ref: '#/components/schemas/TicketType'
         *   head:
         *     summary: Get ticket type count
         *     tags: [TicketType]
         *     responses:
         *       200:
         *         description: Returns count in Total-Items header
         *         headers:
         *           Total-Items:
         *             schema:
         *               type: integer
         *             description: Total number of ticket types
         */
        router.route(`${this.route}s/:flight`).get(this.getAll.bind(this));
        /**
         * @openapi
         * /ticket-type/{id}:
         *   get:
         *     summary: Get a specific ticket type by ID
         *     tags: [TicketType]
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Ticket type ID
         *     responses:
         *       200:
         *         description: Ticket type details
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/TicketType'
         *       404:
         *         description: Ticket type not found
         */
        router.route(`${this.route}/:id`).get(this.getOne.bind(this));
        /**
         * @openapi
         * /ticket-type:
         *   post:
         *     summary: Create a new ticket type
         *     tags: [TicketType]
         *     security:
         *       - bearerAuth: []
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/TicketType'
         *     responses:
         *       201:
         *         description: Ticket type created successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/TicketType'
         *       400:
         *         description: Invalid input
         *       401:
         *         description: Unauthorized (requires airline role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       409:
         *         description: Conflict (ticket type already exists)
         */
        router.route(this.route).post(auth([UserRole.airline]), this.insert.bind(this));
        /**
         * @openapi
         * /ticket-type/{id}:
         *   put:
         *     summary: Update an existing ticket type
         *     tags: [TicketType]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Ticket type ID
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/TicketType'
         *     responses:
         *       200:
         *         description: Ticket type updated successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/TicketType'
         *       400:
         *         description: Invalid input
         *       401:
         *         description: Unauthorized (requires airline role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Ticket type not found
         */
        router.route(`${this.route}/:id`).put(auth([UserRole.airline]), this.update.bind(this));
        /**
         * @openapi
         * /ticket-type/{id}:
         *   delete:
         *     summary: Delete a ticket type
         *     tags: [TicketType]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Ticket type ID
         *     responses:
         *       200:
         *         description: Ticket type deleted successfully
         *       401:
         *         description: Unauthorized (requires airline or admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Ticket type not found
         */
        router.route(`${this.route}/:id`).delete(auth([UserRole.airline, UserRole.admin]), this.remove.bind(this));
    }
}