import Event from '../entities/event.entity'
import ContentController from "./content.controller";

export default class EventController extends ContentController {
    static entity: any = Event;
}
