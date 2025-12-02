import BaseRoute from './base';
import AircraftController from '../controllers/aircraft.controller';
import {Request, Router} from "express";
import {auth} from "../middlewares/auth.middleware";
import {UserRole} from "../dtos/user.dto";
import Aircraft from "../entities/aircraft.entity";

export default class AircraftRoute extends BaseRoute {
    static controller = AircraftController;
    static route = '/aircraft';

    static override parseGetAll(req: Request) {
        const args = super.parseGetAll(req);
        if (req.user?.role === UserRole.airline) args.where = {airline: {id: req.user.id}};
        return args;
    }

    static override getOneCondition(req: Request) {
        const args = super.getOneCondition(req);
        if (req.method === 'GET') args.relations = ['airline'];
        return args;
    }

    static override async insertGuard(req: Request) {
        const data = Object.assign(new Aircraft(), req.body);
        data.airline = req.user!.id;
        return data;
    }

    static setRoutes(router: Router) {
        /**
         * @openapi
         * /aircraft:
         *   get:
         *     summary: Get all aircraft
         *     tags: [Aircraft]
         *     parameters:
         *       - $ref: '#/components/parameters/skip'
         *       - $ref: '#/components/parameters/limit'
         *       - $ref: '#/components/parameters/sort'
         *       - $ref: '#/components/parameters/order'
         *     responses:
         *       200:
         *         description: List of all aircraft
         *         content:
         *           application/json:
         *             schema:
         *               type: array
         *               items:
         *                 $ref: '#/components/schemas/Aircraft'
         *   head:
         *     summary: Get aircraft count
         *     tags: [Aircraft]
         *     responses:
         *       200:
         *         description: Returns count in Total-Items header
         *         headers:
         *           Total-Items:
         *             schema:
         *               type: integer
         *             description: Total number of aircraft
         */
        router.route(this.route).get(this.getAll.bind(this));
        /**
         * @openapi
         * /aircraft/{icao}:
         *   get:
         *     summary: Get a specific aircraft by ICAO
         *     tags: [Aircraft]
         *     parameters:
         *       - in: path
         *         name: icao
         *         schema:
         *           type: string
         *         required: true
         *         description: Aircraft ICAO
         *     responses:
         *       200:
         *         description: Aircraft data
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Aircraft'
         *       404:
         *         description: Aircraft not found
         */
        router.route(`${this.route}/:id`).get(this.getOne.bind(this));
        /**
         * @openapi
         * /aircraft:
         *   post:
         *     summary: Create a new aircraft
         *     tags: [Aircraft]
         *     security:
         *       - bearerAuth: []
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/Aircraft'
         *     responses:
         *       201:
         *         description: Aircraft created successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Aircraft'
         *       400:
         *         description: Invalid input
         *       401:
         *         description: Unauthorized (requires airline role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       409:
         *         description: Conflict (aircraft already exists)
         */
        router.route(this.route).post(auth([UserRole.airline]), this.insert.bind(this));
        /**
         * @openapi
         * /aircraft/{icao}:
         *   put:
         *     summary: Update an existing aircraft
         *     tags: [Aircraft]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: icao
         *         schema:
         *           type: string
         *         required: true
         *         description: Aircraft ICAO
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/Aircraft'
         *     responses:
         *       200:
         *         description: Aircraft updated successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Aircraft'
         *       400:
         *         description: Invalid input
         *       401:
         *         description: Unauthorized (requires airline role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Aircraft not found
         */
        router.route(`${this.route}/:id`).put(auth([UserRole.airline]), this.update.bind(this));
        /**
         * @openapi
         * /aircraft/{icao}:
         *   delete:
         *     summary: Delete an aircraft
         *     tags: [Aircraft]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: icao
         *         schema:
         *           type: string
         *         required: true
         *         description: Aircraft ICAO
         *     responses:
         *       200:
         *         description: Aircraft deleted successfully
         *       401:
         *         description: Unauthorized (requires airline or admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Aircraft not found
         */
        router.route(`${this.route}/:id`).delete(auth([UserRole.airline, UserRole.admin]), this.remove.bind(this));
    }
}