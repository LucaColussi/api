import BaseRoute from './base';
import MediaController, {MediaEventController, MediaPostController} from "../controllers/media.controller";

export default class MediaRoute extends BaseRoute {
    static controller = MediaController;
    static route = '/media';
}

export class MediaEventRoute extends BaseRoute {
    static controller = MediaEventController;
    static route = '/event/media';
}

export class MediaPostRoute extends BaseRoute {
    static controller = MediaPostController;
    static route = '/post/media';
}