import BaseRoute from './base';
import MediaEventController from "../controllers/mediaEvent.controller";

export default class MediaEventRoute extends BaseRoute {
    static controller = MediaEventController;
    static route = '/media-event';
}