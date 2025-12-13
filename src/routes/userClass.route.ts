import BaseRoute from './base';
import UserClassController from "../controllers/userClass.controller";
import {Request, Response, Router} from "express";
import {UserRole} from "../dtos/user.dto";
import {HttpStatusCode} from "../utils/httpStatusCode";

export default class UserClassRoute extends BaseRoute {
    static controller = UserClassController;
    static route = '/me';

    static override getOneCondition(req: Request) {
        return {where: {[this.controller.pk]: req.user!.id}};
    }

    static override async getOne(req: Request, res: Response) {
        if (!req.user) return res.status(HttpStatusCode.OK).json({role: UserRole.anonymous});
        // if (!req.user) return res.status(HttpStatusCode.OK).json({role: 'anonymous'});
        return super.getOne(req, res);
    }

    static setRoutes(router: Router) {
        /**
         * @openapi
         * /me:
         *   get:
         *     summary: Get the current user information
         *     tags: [UserClass]
         *     security:
         *       - bearerAuth: []
         *     responses:
         *       200:
         *         description: User data
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/UserClass'
         *       404:
         *         description: User not found
         */
        router.route(this.route).get(this.getOne.bind(this));
    }
}