import BaseRoute from './base';
import UserController from "../controllers/user.controller";

export default class UserRoute extends BaseRoute {
    static controller = UserController;
    static route = '/user';
}