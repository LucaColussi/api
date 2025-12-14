import BaseRoute from './base';
import PartnerController from "../controllers/partner.controller";
import {Request, Router} from "express";
import {auth} from "../middlewares/auth.middleware";
import {UserRole, UserSpecial} from "../dtos/user.dto";

export default class PartnerRoute extends BaseRoute {
    static controller = PartnerController;
    static route = '/partner';

    static override parseGetAll(req: Request) {
        const args = super.parseGetAll(req);
        if (req.user?.role === UserRole.admin) args.withDeleted = true;
        return args;
    }

    static override getOneCondition(req: Request) {
        const args = super.getOneCondition(req);
        if (req.user?.role === UserRole.admin) args.withDeleted = true;
        if (req.user?.role === UserRole.partner && (req.method !== 'GET' || req.params.id === 'me'))
            args.where[this.controller.pk] = req.user!.id;
        return args;
    }

    static setRoutes(router: Router) {
        /**
         * @openapi
         * /partners:
         *   get:
         *     summary: Get all partners
         *     tags: [Partner]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - $ref: '#/components/parameters/skip'
         *       - $ref: '#/components/parameters/limit'
         *       - $ref: '#/components/parameters/sort'
         *       - $ref: '#/components/parameters/order'
         *     responses:
         *       200:
         *         description: List of partners
         *         content:
         *           application/json:
         *             schema:
         *               type: array
         *               items:
         *                 $ref: '#/components/schemas/Partner'
         *       401:
         *         description: Unauthorized
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *   head:
         *     summary: Get partner count
         *     tags: [Partner]
         *     responses:
         *       200:
         *         description: Returns count in Total-Items header
         *         headers:
         *           Total-Items:
         *             schema:
         *               type: integer
         *             description: Total number of partners
         *       401:
         *         description: Unauthorized
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         */
        router.route(`${this.route}s`).get(this.getAll.bind(this));
        /**
         * @openapi
         * /partner/{id}:
         *   get:
         *     summary: Get a partner by ID
         *     tags: [Partner]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Partner ID
         *     responses:
         *       200:
         *         description: Partner data
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Partner'
         *       404:
         *         description: Partner not found
         */
        router.route(`${this.route}/:id`).get(this.getOne.bind(this));
        // TODO: add register
        // router.route(this.route).post(auth(UserUsers), this.insert.bind(this));
        /**
         * @openapi
         * /partner/{id}:
         *   put:
         *     summary: Update a partner
         *     tags: [Partner]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Partner ID
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/Partner'
         *     responses:
         *       200:
         *         description: Partner updated successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Partner'
         *       400:
         *         description: Invalid input
         *       401:
         *         description: Unauthorized (requires partner role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Partner not found
         */
        router.route(`${this.route}/:id`).put(auth([UserRole.partner]), this.update.bind(this));
        /**
         * @openapi
         * /partner/{id}:
         *   delete:
         *     summary: Delete a partner
         *     tags: [Partner]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Partner ID
         *     responses:
         *       200:
         *         description: Partner deleted successfully
         *       401:
         *         description: Unauthorized (requires partner or admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Partner not found
         */
        router.route(`${this.route}/:id`).delete(auth(UserSpecial), this.remove.bind(this));
    }
}