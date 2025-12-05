import BaseRoute from './base';
import EventController from "../controllers/event.controller";
import {Router} from "express";
import {auth} from "../middlewares/auth.middleware";
import {UserAll, UserRole, UserSpecial} from "../dtos/user.dto";

export default class EventRoute extends BaseRoute {
    static controller = EventController;
    static route = '/event';

    static setRoutes(router: Router) {
        router.route(`${this.route}s`).get(auth(UserAll), this.getAll.bind(this));
        router.route(`${this.route}/:id`).get(auth(UserAll), this.getOne.bind(this));
        router.route(this.route).post(auth([UserRole.partner]), this.insert.bind(this));
        router.route(`${this.route}/:id`).put(auth([UserRole.partner]), this.update.bind(this));
        router.route(`${this.route}/:id`).delete(auth(UserSpecial), this.remove.bind(this));
    }
}