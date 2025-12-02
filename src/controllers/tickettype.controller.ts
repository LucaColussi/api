import BaseController from './base';
import TicketType from "../entities/tickettype.entity";

export default class TicketTypeController extends BaseController {
    static entity: any = TicketType;
}
