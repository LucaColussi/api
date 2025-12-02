import BaseRoute from './base';
import AirportController from '../controllers/airport.controller';
import {Request, Router} from 'express';
import {FindManyOptions} from "typeorm/find-options/FindManyOptions";
import {ILike, Like} from "typeorm";
import {auth} from "../middlewares/auth.middleware";
import {UserRole} from "../dtos/user.dto";

export default class AirportRoute extends BaseRoute {
    static controller = AirportController;
    static route = '/airport';

    static parseGetAll(req: Request): FindManyOptions {
        const args = super.parseGetAll(req);
        const q = (req.query.q as string);
        if (q) args.where = [
            {icao: Like(`%${q.toUpperCase()}%`)},
            {name: ILike(`%${q}%`)},
            {city: ILike(`%${q}%`)},
            {state: ILike(`%${q}%`)},
        ];
        return args;
    }

    static setRoutes(router: Router) {
        /**
         * @openapi
         * /airports:
         *   parameters:
         *     - name: q
         *       in: query
         *       schema:
         *         type: string
         *       description: query on ICAO, name, city or state
         *       example: Italy
         *   get:
         *     summary: Get all airports
         *     tags: [Airport]
         *     parameters:
         *       - $ref: '#/components/parameters/skip'
         *       - $ref: '#/components/parameters/limit'
         *       - $ref: '#/components/parameters/sort'
         *       - $ref: '#/components/parameters/order'
         *     responses:
         *       200:
         *         description: List of all airports
         *         content:
         *           application/json:
         *             schema:
         *               type: array
         *               items:
         *                 $ref: '#/components/schemas/Airport'
         *   head:
         *     summary: Get airport count
         *     tags: [Airport]
         *     responses:
         *       200:
         *         description: Returns count in Total-Items header
         *         headers:
         *           Total-Items:
         *             schema:
         *               type: integer
         *             description: Total number of airports
         */
        router.route(`${this.route}s`).get(this.getAll.bind(this));
        /**
         * @openapi
         * /airport/{icao}:
         *   get:
         *     summary: Get a specific airport by ICAO
         *     tags: [Airport]
         *     parameters:
         *       - in: path
         *         name: icao
         *         required: true
         *         description: Airport ICAO code
         *         schema:
         *           type: string
         *         example: LIPZ
         *     responses:
         *       200:
         *         description: Airport data
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Airport'
         *       404:
         *         description: Airport not found
         */
        router.route(`${this.route}/:id`).get(this.getOne.bind(this));
        /**
         * @openapi
         * /airport:
         *   post:
         *     summary: Create a new airport
         *     tags: [Airport]
         *     security:
         *       - bearerAuth: []
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/Airport'
         *     responses:
         *       201:
         *         description: Airport created successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Airport'
         *       400:
         *         description: Invalid input
         *       401:
         *         description: Unauthorized (requires admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       409:
         *         description: Conflict (airport already exists)
         */
        router.route(this.route).post(auth([UserRole.admin]), this.insert.bind(this));
        /**
         * @openapi
         * /airport/{icao}:
         *   put:
         *     summary: Update an existing airport
         *     tags: [Airport]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: icao
         *         schema:
         *           type: string
         *         required: true
         *         description: Airport ICAO
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/Airport'
         *     responses:
         *       200:
         *         description: Airport updated successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Airport'
         *       400:
         *         description: Invalid input
         *       401:
         *         description: Unauthorized (requires admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Airport not found
         */
        router.route(`${this.route}/:id`).put(auth([UserRole.admin]), this.update.bind(this));
        /**
         * @openapi
         * /airport/{icao}:
         *   delete:
         *     summary: Delete an airport
         *     tags: [Airport]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: icao
         *         schema:
         *           type: string
         *         required: true
         *         description: Airport ICAO
         *     responses:
         *       200:
         *         description: Airport deleted successfully
         *       401:
         *         description: Unauthorized (requires admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Airport not found
         */
        router.route(`${this.route}/:id`).delete(auth([UserRole.admin]), this.remove.bind(this));
    }
}