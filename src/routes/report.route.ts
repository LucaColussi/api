import BaseRoute from './base';
import ReportController from "../controllers/report.controller";
import {Router} from "express";
import {auth} from "../middlewares/auth.middleware";
import {UserRole, UserUsers} from "../dtos/user.dto";

export default class ReportRoute extends BaseRoute {
    static controller = ReportController;
    static route = '/report';

    static setRoutes(router: Router) {
        router.route(`${this.route}s`).get(auth([UserRole.admin]), this.getAll.bind(this));
        router.route(`${this.route}/:id`).get(auth([UserRole.admin]), this.getOne.bind(this));
        router.route(this.route).post(auth(UserUsers), this.insert.bind(this));
        // router.route(`${this.route}/:id`).put(auth(UserUsers), this.update.bind(this));
        router.route(`${this.route}/:id`).delete(auth([UserRole.admin]), this.remove.bind(this));
    }
}
