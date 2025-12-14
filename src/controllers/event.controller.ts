import Event from '../entities/event.entity'
import BaseController from './base';
import {FindOneOptions} from "typeorm/find-options/FindOneOptions";

export default class EventController extends BaseController {
    static entity: any = Event;

    static override async remove(args: FindOneOptions) {
        return super.softRemove(args);
    }
}
