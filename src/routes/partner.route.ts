import BaseRoute from './base';
import PartnerController from "../controllers/partner.controller";
import {Router} from "express";
import {auth} from "../middlewares/auth.middleware";
import {UserAll, UserRole, UserSpecial, UserUsers} from "../dtos/user.dto";

export default class PartnerRoute extends BaseRoute {
    static controller = PartnerController;
    static route = '/partner';

    static setRoutes(router: Router) {
        router.route(`${this.route}s`).get(auth(UserAll), this.getAll.bind(this));
        router.route(`${this.route}/:id`).get(auth(UserAll), this.getOne.bind(this));
        // TODO: add register
        // router.route(this.route).post(auth(UserUsers), this.insert.bind(this));
        router.route(`${this.route}/:id`).put(auth([UserRole.partner]), this.update.bind(this));
        router.route(`${this.route}/:id`).delete(auth(UserSpecial), this.remove.bind(this));
    }
}