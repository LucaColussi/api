import BaseRoute from './base';
import CommentController from "../controllers/comment.controller";

export default class CommentRoute extends BaseRoute {
    static controller = CommentController;
    static route = '/comment';
}