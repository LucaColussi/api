import BaseRoute from './base';
import AirlineController from '../controllers/airline.controller';
import {Request, Router} from "express";
import {auth} from "../middlewares/auth.middleware";
import {UserRole} from "../dtos/user.dto";
import {FindManyOptions} from "typeorm/find-options/FindManyOptions";
import {ILike, Like} from "typeorm";

export default class AirlineRoute extends BaseRoute {
    static controller = AirlineController;
    static route = '/airline';

    static parseGetAll(req: Request): FindManyOptions {
        const args = super.parseGetAll(req);
        const q = (req.query.q as string);
        if (q) args.where = [
            {icao: Like(`%${q.toUpperCase()}%`)},
            {name: ILike(`%${q}%`)},
        ];
        return args;
    }

    static override getOneCondition(req: Request) {
        const args: any = {where: {}};
        const id = req.params.id;
        if (req.user?.role === UserRole.airline && (id === 'me' || req.method !== 'GET')) args.where[this.controller.pk] = req.user!.id;
        else if (Number.isInteger(parseInt(id))) args.where = {[this.controller.pk]: id};
        else args.where = {icao: id.toUpperCase()};
        return args;
    }

    static setRoutes(router: Router) {
        /**
         * @openapi
         * /airlines:
         *   parameters:
         *     - name: q
         *       in: query
         *       schema:
         *         type: string
         *       description: query on ICAO or name
         *       example: aca
         *   get:
         *     summary: Get all airlines
         *     tags: [Airline]
         *     parameters:
         *       - $ref: '#/components/parameters/skip'
         *       - $ref: '#/components/parameters/limit'
         *       - $ref: '#/components/parameters/sort'
         *       - $ref: '#/components/parameters/order'
         *     responses:
         *       200:
         *         description: List of all airlines
         *         content:
         *           application/json:
         *             schema:
         *               type: array
         *               items:
         *                 $ref: '#/components/schemas/Airline'
         *   head:
         *     summary: Get airline count
         *     tags: [Airline]
         *     responses:
         *       200:
         *         description: Returns count in Total-Items header
         *         headers:
         *           Total-Items:
         *             schema:
         *               type: integer
         *             description: Total number of airlines
         */
        router.route(`${this.route}s`).get(this.getAll.bind(this));
        /**
         * @openapi
         * /airline/{id}:
         *   get:
         *     summary: Get a specific airline by ID or ICAO
         *     tags: [Airline]
         *     parameters:
         *       - in: path
         *         name: id
         *         required: true
         *         description: Airline ID (integer) or ICAO code (string)
         *         schema:
         *           oneOf:
         *             - type: integer
         *             - type: string
         *         example: 1
         *     responses:
         *       200:
         *         description: Airline data
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Airline'
         *       404:
         *         description: Airline not found
         */
        router.route(`${this.route}/:id`).get(this.getOne.bind(this));
        /**
         * @openapi
         * /airline/{id}:
         *   put:
         *     summary: Update an existing airline
         *     tags: [Airline]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Airline ID
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/Airline'
         *     responses:
         *       200:
         *         description: Airline updated successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Airline'
         *       400:
         *         description: Invalid input
         *       401:
         *         description: Unauthorized (requires admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Airline not found
         */
        router.route(`${this.route}/:id`).put(auth([UserRole.airline]), this.update.bind(this));
        /**
         * @openapi
         * /airline/{id}:
         *   delete:
         *     summary: Delete an airline
         *     tags: [Airline]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Airline ID
         *     responses:
         *       200:
         *         description: Airline deleted successfully
         *       401:
         *         description: Unauthorized (requires airline or admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Airline not found
         */
        router.route(`${this.route}/:id`).delete(auth([UserRole.airline, UserRole.admin]), this.remove.bind(this));
    }
}