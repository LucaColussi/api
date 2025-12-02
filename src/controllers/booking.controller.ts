import Booking from '../entities/booking.entity'
import BaseController from './base';
import TicketController from "./ticket.controller";
import Ticket from "../entities/ticket.entity";
import TicketType from "../entities/tickettype.entity";
import Flight from "../entities/flight.entity";
import Aircraft from "../entities/aircraft.entity";
import {data} from "../dtos/data.dto";
import {FindOneOptions} from "typeorm/find-options/FindOneOptions";
import TicketTypeController from "./tickettype.controller";
import ExtraController from "./extra.controller";

export default class BookingController extends BaseController {
    static entity: any = Booking;

    static async updatePrice(ticket: number) {
        const value = parseFloat((await ExtraController.qb('extra')
            .select('COALESCE(SUM(price), 0)', 'value')
            .innerJoin('extra_booking', 'eb', 'eb."extraId" = id')
            .where('eb."bookingId" = :id', {id: ticket})
            .getRawOne()).value);
        const type = await TicketTypeController.getOne({where: {tickets: {id: ticket}}});
        const total = parseFloat(type.price) + value;
        await this.update({where: {[this.pk]: ticket}}, {price: total});
    }

    static override async insert(obj: data) {
        const ticket = await TicketController.getOne({
            where: {[TicketController.pk]: obj.ticket}
        });
        if (!ticket) return null;
        obj.price = 1;
        obj.id = obj.ticket;
        let res = await super.insert(obj);
        await this.updatePrice(res.id);
        res = await this.getOne({where: {[this.pk]: res.id}});
        await TicketController.remove({
            where: {[TicketController.pk]: res.id}
        });
        return res;
    }

    static override async remove(args: FindOneOptions) {
        const id = await super.remove(args);
        args.withDeleted = true;
        args.where = {[TicketController.pk]: id}
        if (id) await TicketController.update(args, {deleted_at: null});
        return id;
    }

    static async getRevenue(args: { airline?: string, passenger?: number, group?: boolean }) {
        let query: any = this.qb('booking')
            .select('COALESCE(SUM(booking.price), 0)::float', 'total')
            .addSelect('COALESCE(SUM(tt.price), 0)::float', 'total_tickets')
            .addSelect('COUNT(*)::int', 'count')
        if (args.airline) {
            query = query.withDeleted()
                .innerJoin(Ticket, 'ticket', 'ticket.id = booking.ticket')
                .innerJoin(TicketType, 'tt', 'tt.id = ticket.type')
                .innerJoin(Flight, 'flight', 'flight.id = tt.flight')
                .innerJoin(Aircraft, 'aircraft', 'aircraft.icao = flight.aircraft')
                .where('aircraft.airline = :airline', {airline: args.airline});
        } else if (args.passenger) {
            query = query.withDeleted()
                .innerJoin(Ticket, 'ticket', 'ticket.id = booking.ticket')
                .innerJoin(TicketType, 'tt', 'tt.id = ticket.type')
                .where('booking.passenger = :passenger', {passenger: args.passenger});
        } else return null;
        if (args.group) {
            query = query.addSelect(`DATE_TRUNC('month', booking.purchase_time)`, 'month')
                .groupBy('month').orderBy('month');
        }
        return query.execute();
    }
}
