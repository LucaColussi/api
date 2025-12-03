import BaseRoute from './base';
import EventController from "../controllers/event.controller";

export default class EventRoute extends BaseRoute {
    static controller = EventController;
    static route = '/event';
}