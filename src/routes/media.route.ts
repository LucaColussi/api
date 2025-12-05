import BaseRoute from './base';
import MediaController from "../controllers/media.controller";

export default class MediaRoute extends BaseRoute {
    static controller = MediaController;
    static route = '/media';
}
