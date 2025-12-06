import BaseRoute from './base';
import {Router} from "express";
import {auth} from "../middlewares/auth.middleware";
import {UserRole} from "../dtos/user.dto";
import AdminController from "../controllers/admin.controller";

export default class AdminRoute extends BaseRoute {
    static controller = AdminController;
    static route = '/admin';

    static setRoutes(router: Router) {
        /**
         * @openapi
         * /admins:
         *   get:
         *     summary: Get all admins
         *     tags: [Admin]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - $ref: '#/components/parameters/skip'
         *       - $ref: '#/components/parameters/limit'
         *       - $ref: '#/components/parameters/sort'
         *       - $ref: '#/components/parameters/order'
         *     responses:
         *       200:
         *         description: List of admins
         *         content:
         *           application/json:
         *             schema:
         *               type: array
         *               items:
         *                 $ref: '#/components/schemas/Admin'
         *       401:
         *         description: Unauthorized (requires admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *   head:
         *     summary: Get admin count
         *     tags: [Admin]
         *     responses:
         *       200:
         *         description: Returns count in Total-Items header
         *         headers:
         *           Total-Items:
         *             schema:
         *               type: integer
         *             description: Total number of admins
         *       401:
         *         description: Unauthorized (requires admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         */
        router.route(`${this.route}s`).get(auth([UserRole.admin]), this.getAll.bind(this));
        /**
         * @openapi
         * /admin/{id}:
         *   get:
         *     summary: Get an admin by ID
         *     tags: [Admin]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: number
         *         required: true
         *         description: Admin ID
         *     responses:
         *       200:
         *         description: Admin data
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Admin'
         *       401:
         *         description: Unauthorized (requires admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Admin not found
         */
        router.route(`${this.route}/:id`).get(auth([UserRole.admin]), this.getOne.bind(this));
        /**
         * @openapi
         * /admin:
         *   post:
         *     summary: Create a new admin
         *     tags: [Admin]
         *     security:
         *       - bearerAuth: []
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/Admin'
         *     responses:
         *       201:
         *         description: Admin created successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Admin'
         *       400:
         *         description: Invalid input
         *       401:
         *         description: Unauthorized (requires admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       409:
         *         description: Conflict (admin already exists)
         */
        router.route(this.route).post(auth([UserRole.admin]), this.insert.bind(this));
        /**
         * @openapi
         * /admin/{id}:
         *   put:
         *     summary: Update an admin
         *     tags: [Admin]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: string
         *         required: true
         *         description: Admin ID
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/Admin'
         *     responses:
         *       200:
         *         description: Admin updated successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Admin'
         *       400:
         *         description: Invalid input
         *       401:
         *         description: Unauthorized (requires admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Admin not found
         */
        router.route(`${this.route}/:id`).put(auth([UserRole.admin]), this.update.bind(this));
        /**
         * @openapi
         * /admin/{id}:
         *   delete:
         *     summary: Delete an admin
         *     tags: [Admin]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: string
         *         required: true
         *         description: Admin ID
         *     responses:
         *       200:
         *         description: Admin deleted successfully
         *       401:
         *         description: Unauthorized (requires admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Admin not found
         */
        router.route(`${this.route}/:id`).delete(auth([UserRole.admin]), this.remove.bind(this));
    }
}