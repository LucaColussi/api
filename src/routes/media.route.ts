import BaseRoute from './base';
import MediaController from "../controllers/media.controller";
import {Router} from "express";
import {auth} from "../middlewares/auth.middleware";
import {UserAll, UserUsers} from "../dtos/user.dto";

export default class MediaRoute extends BaseRoute {
    static controller = MediaController;
    static route = '/media';

    static setRoutes(router: Router) {
        router.route(`${this.route}s`).get(auth(UserAll), this.getAll.bind(this));
        router.route(`${this.route}/:id`).get(auth(UserAll), this.getOne.bind(this));
        router.route(this.route).post(auth(UserUsers), this.insert.bind(this));
        // router.route(`${this.route}/:id`).put(auth(UserUsers), this.update.bind(this));
        router.route(`${this.route}/:id`).delete(auth(UserAll), this.remove.bind(this));
    }
}
