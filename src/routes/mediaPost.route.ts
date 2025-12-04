import BaseRoute from './base';
import MediaPostController from "../controllers/mediaPost.controller";

export default class MediaPostRoute extends BaseRoute {
    static controller = MediaPostController;
    static route = '/media-post';
}