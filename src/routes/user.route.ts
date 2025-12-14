import BaseRoute from './base';
import UserController from "../controllers/user.controller";
import {NextFunction, Request, Router} from "express";
import {auth} from "../middlewares/auth.middleware";
import {UserRole} from "../dtos/user.dto";

export default class UserRoute extends BaseRoute {
    static controller = UserController;
    static route = '/user';

    static override parseGetAll(req: Request) {
        const args = super.parseGetAll(req);
        if (req.user?.role === UserRole.admin) args.withDeleted = true;
        return args;
    }

    static override getOneCondition(req: Request) {
        const args = super.getOneCondition(req);
        if (req.user?.role === UserRole.admin) args.withDeleted = true;
        if (req.user?.role === UserRole.user && (req.method !== 'GET' || req.params.id === 'me'))
            args.where[this.controller.pk] = req.user!.id;
        return args;
    }

    static setRoutes(router: Router) {
        /**
         * @openapi
         * /users:
         *   get:
         *     summary: Get all users
         *     tags: [User]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - $ref: '#/components/parameters/skip'
         *       - $ref: '#/components/parameters/limit'
         *       - $ref: '#/components/parameters/sort'
         *       - $ref: '#/components/parameters/order'
         *     responses:
         *       200:
         *         description: List of users
         *         content:
         *           application/json:
         *             schema:
         *               type: array
         *               items:
         *                 $ref: '#/components/schemas/User'
         *   head:
         *     summary: Get user count
         *     tags: [User]
         *     responses:
         *       200:
         *         description: Returns count in Total-Items header
         *         headers:
         *           Total-Items:
         *             schema:
         *               type: integer
         *             description: Total number of users
         */
        router.route(`${this.route}s`).get(this.getAll.bind(this));
        /**
         * @openapi
         * /user/{id}:
         *   get:
         *     summary: Get a user by ID
         *     tags: [User]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: User ID or 'me' for the current user
         *         examples:
         *           me:
         *             value: me
         *             summary: Get current authenticated user
         *           id:
         *             value: 1
         *             summary: Get user by ID
         *     responses:
         *       200:
         *         description: User data
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/User'
         *       404:
         *         description: User not found
         */
        router.route(`${this.route}/:id`).get(this.getOne.bind(this));
        /**
         * @openapi
         * /user/{id}:
         *   put:
         *     summary: Update a user
         *     tags: [User]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: User ID
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/User'
         *     responses:
         *       200:
         *         description: User updated successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/User'
         *       400:
         *         description: Invalid input
         *       401:
         *         description: Unauthorized
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: User not found
         */
        router.route(`${this.route}/:id`).put(auth([UserRole.user]), this.update.bind(this));
        /**
         * @openapi
         * /user/{id}:
         *   delete:
         *     summary: Delete a user
         *     tags: [User]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: User ID
         *     responses:
         *       200:
         *         description: User deleted successfully
         *       401:
         *         description: Unauthorized
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: User not found
         */
        router.route(`${this.route}/:id`).delete(auth([UserRole.user, UserRole.admin]), this.remove.bind(this));
    }
}