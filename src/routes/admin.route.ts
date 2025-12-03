import BaseRoute from './base';
import {Router} from "express";
import {auth} from "../middlewares/auth.middleware";
import {UserRole} from "../dtos/user.dto";
import AdminController from "../controllers/admin.controller";

export default class AdminRoute extends BaseRoute {
    static controller = AdminController;
    static route = '/admin';

    static setRoutes(router: Router) {
        router.route(`${this.route}s`).get(auth([UserRole.admin]), this.getAll.bind(this));
        router.route(`${this.route}/:id`).get(auth([UserRole.admin]), this.getOne.bind(this));
        router.route(this.route).post(auth([UserRole.admin]), this.insert.bind(this));
        router.route(`${this.route}/:id`).put(auth([UserRole.admin]), this.update.bind(this));
        router.route(`${this.route}/:id`).delete(auth([UserRole.admin]), this.remove.bind(this));
    }
}