import Event from '../entities/event.entity'
import BaseController from './base';

export default class EventController extends BaseController {
    static entity: any = Event;
}
