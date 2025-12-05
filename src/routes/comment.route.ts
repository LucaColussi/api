import BaseRoute from './base';
import CommentController from "../controllers/comment.controller";
import {Router} from "express";
import {auth} from "../middlewares/auth.middleware";
import {UserAll, UserUsers} from "../dtos/user.dto";

export default class CommentRoute extends BaseRoute {
    static controller = CommentController;
    static route = '/comment';

    static setRoutes(router: Router) {
        router.route(`${this.route}s`).get(auth(UserAll), this.getAll.bind(this));
        router.route(`${this.route}/:id`).get(auth(UserAll), this.getOne.bind(this));
        router.route(this.route).post(auth(UserUsers), this.insert.bind(this));
        router.route(`${this.route}/:id`).put(auth(UserUsers), this.update.bind(this));
        router.route(`${this.route}/:id`).delete(auth(UserAll), this.remove.bind(this));
    }
}