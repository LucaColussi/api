import BaseRoute from './base';
import ExtraController from '../controllers/extra.controller';
import {Request, Router} from "express";
import {auth} from "../middlewares/auth.middleware";
import {UserRole} from "../dtos/user.dto";
import {FindManyOptions} from "typeorm/find-options/FindManyOptions";
import FlightController from "../controllers/flight.controller";
import Extra from "../entities/extra.entity";

export default class ExtraRoute extends BaseRoute {
    static controller = ExtraController;
    static route = '/extra';

    static override getOneCondition(req: Request) {
        const args: { [key: string]: any } = super.getOneCondition(req);
        if (req.user?.role === UserRole.airline && req.method !== 'GET')
            args.where.flight = {aircraft: {airline: req.user.id}};
        return args;
    }

    static override parseGetAll(req: Request): FindManyOptions {
        const args = super.parseGetAll(req);
        const flight = req.params.flight;
        args.where = {flight: {[FlightController.pk]: flight}};
        return args;
    }

    static override async insertGuard(req: Request) {
        const data = Object.assign(new Extra(), req.body);
        const flight = await FlightController.getOne({
            where: {[FlightController.pk]: data.flight, aircraft: {airline: {id: req.user!.id}}}
        });
        if (!flight) return null;
        return data;
    }

    static override async updateGuard(req: Request) {
        const data = await super.updateGuard(req);
        if (data.flight) {
            const flight = await FlightController.getOne({where: {aircraft: {airline: {id: req.user!.id}}, id: data.flight}});
            if (!flight) delete data.flight;
        }
        return data;
    }

    static setRoutes(router: Router) {
        /**
         * @openapi
         * /extras/{flight}:
         *   parameters:
         *     - in: path
         *       name: flight
         *       schema:
         *         type: string
         *       required: true
         *       description: Flight ID
         *   get:
         *     summary: Get all extras for a flight
         *     tags: [Extra]
         *     parameters:
         *       - $ref: '#/components/parameters/skip'
         *       - $ref: '#/components/parameters/limit'
         *       - $ref: '#/components/parameters/sort'
         *       - $ref: '#/components/parameters/order'
         *     responses:
         *       200:
         *         description: List of extras
         *         content:
         *           application/json:
         *             schema:
         *               type: array
         *               items:
         *                 $ref: '#/components/schemas/Extra'
         *   head:
         *     summary: Get extras count
         *     tags: [Extra]
         *     responses:
         *       200:
         *         description: Returns count in Total-Items header
         *         headers:
         *           Total-Items:
         *             schema:
         *               type: integer
         *             description: Total number of extras
         */
        router.route(`${this.route}s/:flight`).get(this.getAll.bind(this));
        /**
         * @openapi
         * /extra/{id}:
         *   get:
         *     summary: Get a specific extra by ID
         *     tags: [Extra]
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Extra ID
         *     responses:
         *       200:
         *         description: Extra details
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Extra'
         *       404:
         *         description: Extra not found
         */
        router.route(`${this.route}/:id`).get(this.getOne.bind(this));
        /**
         * @openapi
         * /extra:
         *   post:
         *     summary: Create a new extra
         *     tags: [Extra]
         *     security:
         *       - bearerAuth: []
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/Extra'
         *     responses:
         *       201:
         *         description: Extra created successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Extra'
         *       400:
         *         description: Invalid input
         *       401:
         *         description: Unauthorized (requires airline role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       409:
         *         description: Conflict (extra already exists)
         */
        router.route(this.route).post(auth([UserRole.airline]), this.insert.bind(this));
        /**
         * @openapi
         * /extra/{id}:
         *   put:
         *     summary: Update an existing extra
         *     tags: [Extra]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Extra ID
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/Extra'
         *     responses:
         *       200:
         *         description: Extra updated successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Extra'
         *       400:
         *         description: Invalid input
         *       401:
         *         description: Unauthorized (requires airline role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Extra not found
         */
        router.route(`${this.route}/:id`).put(auth([UserRole.airline]), this.update.bind(this));
        /**
         * @openapi
         * /extra/{id}:
         *   delete:
         *     summary: Delete an extra
         *     tags: [Extra]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Extra ID
         *     responses:
         *       200:
         *         description: Extra deleted successfully
         *       401:
         *         description: Unauthorized (requires airline or admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Extra not found
         */
        router.route(`${this.route}/:id`).delete(auth([UserRole.airline, UserRole.admin]), this.remove.bind(this));
    }
}
