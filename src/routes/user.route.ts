import BaseRoute from './base';
import UserController from "../controllers/user.controller";
import {Router} from "express";
import {auth} from "../middlewares/auth.middleware";
import {UserAll, UserUsers} from "../dtos/user.dto";

export default class UserRoute extends BaseRoute {
    static controller = UserController;
    static route = '/user';

    static setRoutes(router: Router) {
        router.route(`${this.route}s`).get(auth(UserAll), this.getAll.bind(this));
        router.route(`${this.route}/:id`).get(auth(UserAll), this.getOne.bind(this));
        router.route(this.route).post(auth(UserUsers), this.insert.bind(this));
        router.route(`${this.route}/:id`).put(auth(UserUsers), this.update.bind(this));
        router.route(`${this.route}/:id`).delete(auth(UserAll), this.remove.bind(this));
    }
}