import BaseRoute from './base';
import PassengerController from '../controllers/passenger.controller';
import {Request, Router} from "express";
import {auth} from "../middlewares/auth.middleware";
import {UserRole} from "../dtos/user.dto";

export default class PassengerRoute extends BaseRoute {
    static controller = PassengerController;
    static route = '/passenger';

    static override getOneCondition(req: Request) {
        const args = super.getOneCondition(req);
        if (req.user?.role === UserRole.passenger) args.where[this.controller.pk] = req.user!.id;
        return args;
    }

    static setRoutes(router: Router) {
        /**
         * @openapi
         * /passengers:
         *   get:
         *     summary: Get all passengers
         *     tags: [Passenger]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - $ref: '#/components/parameters/skip'
         *       - $ref: '#/components/parameters/limit'
         *       - $ref: '#/components/parameters/sort'
         *       - $ref: '#/components/parameters/order'
         *     responses:
         *       200:
         *         description: List of passengers
         *         content:
         *           application/json:
         *             schema:
         *               type: array
         *               items:
         *                 $ref: '#/components/schemas/Passenger'
         *       401:
         *         description: Unauthorized (requires admin or airline role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *   head:
         *     summary: Get passenger count
         *     tags: [Passenger]
         *     security:
         *       - bearerAuth: []
         *     responses:
         *       200:
         *         description: Returns count in Total-Items header
         *         headers:
         *           Total-Items:
         *             schema:
         *               type: integer
         *             description: Total number of passengers
         *       401:
         *         description: Unauthorized (requires admin or airline role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         */
        router.route(`${this.route}s`).get(auth([UserRole.admin, UserRole.airline]), this.getAll.bind(this));
        /**
         * @openapi
         * /passenger/{id}:
         *   get:
         *     summary: Get a specific passenger by ID
         *     tags: [Passenger]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Passenger ID
         *     responses:
         *       200:
         *         description: Passenger details
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Passenger'
         *       401:
         *         description: Unauthorized
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Passenger not found
         */
        router.route(`${this.route}/:id`).get(auth(), this.getOne.bind(this));
        /**
         * @openapi
         * /passenger/{id}:
         *   put:
         *     summary: Update an existing passenger
         *     tags: [Passenger]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Passenger ID
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/Passenger'
         *     responses:
         *       200:
         *         description: Passenger updated successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Passenger'
         *       400:
         *         description: Invalid input
         *       401:
         *         description: Unauthorized (requires passenger role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Passenger not found
         */
        router.route(`${this.route}/:id`).put(auth([UserRole.passenger]), this.update.bind(this));
        /**
         * @openapi
         * /passenger/{id}:
         *   delete:
         *     summary: Delete a passenger
         *     tags: [Passenger]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Passenger ID
         *     responses:
         *       200:
         *         description: Passenger deleted successfully
         *       401:
         *         description: Unauthorized (requires passenger or admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Passenger not found
         */
        router.route(`${this.route}/:id`).delete(auth([UserRole.passenger, UserRole.admin]), this.remove.bind(this));
    }
}