import BaseRoute from './base';
import UserController from "../controllers/user.controller";
import {Router} from "express";
import {auth} from "../middlewares/auth.middleware";
import {UserAll, UserRole, UserUsers} from "../dtos/user.dto";
import {Request} from "express";

export default class UserRoute extends BaseRoute {
    static controller = UserController;
    static route = '/user';

    static override getOneCondition(req: Request) {
        const args = super.getOneCondition(req);
        if (req.user?.role === UserRole.user) args.where[this.controller.pk] = req.user!.id;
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
         *       401:
         *         description: Unauthorized (requires admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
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
         *         description: User ID
         *     responses:
         *       200:
         *         description: User data
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/User'
         *       401:
         *         description: Unauthorized
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: User not found
         */
        router.route(`${this.route}/:id`).get(this.getOne.bind(this));
        /**
         * @openapi
         * /user:
         *   post:
         *     summary: Create a new user
         *     tags: [User]
         *     security:
         *       - bearerAuth: []
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/User'
         *     responses:
         *       201:
         *         description: User created successfully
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
         *       409:
         *         description: Conflict (user already exists)
         */
        router.route(this.route).post(auth(UserUsers), this.insert.bind(this));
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
        router.route(`${this.route}/:id`).put(auth(UserUsers), this.update.bind(this));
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
        router.route(`${this.route}/:id`).delete(auth(UserAll), this.remove.bind(this));
    }
}