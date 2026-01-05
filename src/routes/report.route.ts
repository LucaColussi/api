import BaseRoute from './base';
import ReportController from "../controllers/report.controller";
import {Request, Router} from "express";
import {auth} from "../middlewares/auth.middleware";
import {UserRole, UserUsers} from "../dtos/user.dto";
import Report from "../entities/report.entity";
import ContentController from "../controllers/content.controller";

export default class ReportRoute extends BaseRoute {
    static controller = ReportController;
    static route = '/report';

    static override parseGetAll(req: Request) {
        const args = super.parseGetAll(req);
        args.relations = ['content', 'author'];
        // args.where = {content: {deleted_at: null}};
        return args;
    }

    static override getOneCondition(req: Request) {
        const args = super.getOneCondition(req);
        if (req.method === 'GET') args.relations = ['content', 'author'];
        return args;
    }

    static override async insertGuard(req: Request) {
        const data = Object.assign(new Report(), req.body);
        data.author = req.user!.id;
        if (!data.content) return null;
        const content = await ContentController.getOne({where: {id: data.content}});
        if (!content) return null;
        return data;
    }

    static setRoutes(router: Router) {
        /**
         * @openapi
         * /reports:
         *   get:
         *     summary: Get all reports
         *     tags: [Report]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - $ref: '#/components/parameters/skip'
         *       - $ref: '#/components/parameters/limit'
         *       - $ref: '#/components/parameters/sort'
         *       - $ref: '#/components/parameters/order'
         *     responses:
         *       200:
         *         description: List of reports
         *         content:
         *           application/json:
         *             schema:
         *               type: array
         *               items:
         *                 $ref: '#/components/schemas/Report'
         *       401:
         *         description: Unauthorized (requires admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *   head:
         *     summary: Get report count
         *     tags: [Report]
         *     responses:
         *       200:
         *         description: Returns count in Total-Items header
         *         headers:
         *           Total-Items:
         *             schema:
         *               type: integer
         *             description: Total number of reports
         *       401:
         *         description: Unauthorized (requires admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         */
        router.route(`${this.route}s`).get(auth([UserRole.admin]), this.getAll.bind(this));
        /**
         * @openapi
         * /report/{id}:
         *   get:
         *     summary: Get a report by ID
         *     tags: [Report]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Report ID
         *     responses:
         *       200:
         *         description: Report data
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Report'
         *       401:
         *         description: Unauthorized (requires admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Report not found
         */
        router.route(`${this.route}/:id`).get(auth([UserRole.admin]), this.getOne.bind(this));
        /**
         * @openapi
         * /report:
         *   post:
         *     summary: Create a new report
         *     tags: [Report]
         *     security:
         *       - bearerAuth: []
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             type: object
         *             required:
         *               - reason
         *               - content
         *             properties:
         *               reason:
         *                 type: string
         *                 description: The reason for the report
         *               content:
         *                 type: integer
         *                 description: The ID of the content (post, event, or comment) being reported
         *     responses:
         *       201:
         *         description: Report created successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Report'
         *       400:
         *         description: Invalid input
         *       401:
         *         description: Unauthorized
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         */
        router.route(this.route).post(auth(UserUsers), this.insert.bind(this));
        // router.route(`${this.route}/:id`).put(auth(UserUsers), this.update.bind(this));
        /**
         * @openapi
         * /report/{id}:
         *   delete:
         *     summary: Delete a report
         *     tags: [Report]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Report ID
         *     responses:
         *       200:
         *         description: Report deleted successfully
         *       401:
         *         description: Unauthorized (requires admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Report not found
         */
        router.route(`${this.route}/:id`).delete(auth([UserRole.admin]), this.remove.bind(this));
    }
}
