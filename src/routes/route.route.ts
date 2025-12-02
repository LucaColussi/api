import BaseRoute from './base';
import RouteController from "../controllers/route.controller";
import {Request, Response, Router} from "express";
import {HttpStatusCode} from "../utils/httpStatusCode";
import FlightController from "../controllers/flight.controller";
import {auth} from "../middlewares/auth.middleware";
import {UserRole} from "../dtos/user.dto";

export default class RouteRoute extends BaseRoute {
    static controller = RouteController;
    static route = '/route';

    static override async getAll(req: Request, res: Response) {
        try {
            const args = this.parseGetAll(req);
            if (req.user?.role === UserRole.airline) {
                const data = await FlightController.getRoutes(args, req.user.id);
                return res.status(HttpStatusCode.OK).json(data);
            }
            return super.getAll(req, res);
        } catch (err) {
            return res.status(HttpStatusCode.BadRequest).json({error: (err as Error).message});
        }
    }

    static setRoutes(router: Router) {
        /**
         * @openapi
         * /routes:
         *   get:
         *     summary: Get all routes
         *     tags: [Route]
         *     parameters:
         *       - $ref: '#/components/parameters/skip'
         *       - $ref: '#/components/parameters/limit'
         *       - $ref: '#/components/parameters/sort'
         *       - $ref: '#/components/parameters/order'
         *     responses:
         *       200:
         *         description: List of all routes
         *         content:
         *           application/json:
         *             schema:
         *               type: array
         *               items:
         *                 $ref: '#/components/schemas/Route'
         *   head:
         *     summary: Get route count
         *     tags: [Route]
         *     responses:
         *       200:
         *         description: Returns count in Total-Items header
         *         headers:
         *           Total-Items:
         *             schema:
         *               type: integer
         *             description: Total number of routes
         */
        router.route(`${this.route}s`).get(this.getAll.bind(this));
        /**
         * @openapi
         * /route/{id}:
         *   get:
         *     summary: Get a specific route by ID
         *     tags: [Route]
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Route ID
         *     responses:
         *       200:
         *         description: Route details
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Route'
         *       404:
         *         description: Route not found
         */
        router.route(`${this.route}/:id`).get(this.getOne.bind(this));
        /**
         * @openapi
         * /route/{id}:
         *   delete:
         *     summary: Delete a route
         *     tags: [Route]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Route ID
         *     responses:
         *       200:
         *         description: Route deleted successfully
         *       401:
         *         description: Unauthorized (requires admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Route not found
         */
        router.route(`${this.route}/:id`).delete(auth([UserRole.admin]), this.remove.bind(this));
    }
}