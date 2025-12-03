import BaseRoute from './base';
import PostController from "../controllers/post.controller";

export default class PostRoute extends BaseRoute {
    static controller = PostController;
    static route = '/post';
}