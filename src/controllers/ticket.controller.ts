import Ticket from '../entities/ticket.entity'
import BaseController from './base';
import {FindOneOptions} from "typeorm";

export default class TicketController extends BaseController {
    static entity: any = Ticket;

    static async remove(args: FindOneOptions) {
        return super.softRemove(args);
    }
}
