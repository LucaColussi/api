import Flight from '../entities/flight.entity'
import BaseController from './base';
import {FlightSearch} from "../dtos/flight.dto";
import RouteController from "./route.controller";
import {FindManyOptions} from "typeorm/find-options/FindManyOptions";
import Route from "../entities/route.entity";
import Aircraft from "../entities/aircraft.entity";
import TicketType from "../entities/tickettype.entity";
import Ticket from "../entities/ticket.entity";
import {data} from "../dtos/data.dto";

export default class FlightController extends BaseController {
    static entity: any = Flight;

    static async getRoutes(args: FindManyOptions, airline: number) {
        let query = this.qb('flight')
            .select('route.id', 'id')
            .addSelect('route.source_airport_id', 'source_airport_id')
            .addSelect('route.destination_airport_id', 'destination_airport_id')
            .distinct(true)
            .innerJoin(Route, 'route', 'flight.route_id = route.id')
            .innerJoin(Aircraft, 'aircraft', 'flight.aircraft_id = aircraft.icao')
            .where('aircraft.airline_id = :airline', {airline});
        if (args.skip) query = query.skip(args.skip);
        if (args.take) query = query.limit(args.take);
        const keys = Object.keys(args.order ?? {});
        if (keys.length === 1) {
            let key = keys[0];
            if (key === 'popular') {
                query = query.addSelect('COUNT(*)::int', 'tickets')
                    .withDeleted()
                    .innerJoin(TicketType, 'tt', 'tt.flight = flight.id')
                    .innerJoin(Ticket, 'ticket', 'ticket.type = tt.id')
                    .andWhere('ticket.deleted_at IS NOT NULL')
                    .groupBy('route.id')
                args.order = {tickets: args.order?.[key]};
                key = 'tickets';
            }
            query = query.orderBy(key, args.order?.[key] as 'ASC' | 'DESC' ?? 'ASC');
        }
        return query.execute();
    }

    static override async insert(obj: data) {
        obj['route'] = await RouteController.insert(obj['route']);
        return super.insert(obj);
    }

    static async direct(args: FlightSearch) {
        let query = super.qb('flight')
            .select('flight')
            .addSelect('MIN(ticket_type.price)', 'min_price')
            .innerJoin(Route, 'route',
                'route.id = flight.route_id')
            .innerJoin(TicketType, 'ticket_type',
                'ticket_type.flight_id = flight.id')
            .innerJoin(Ticket, 'ticket',
                'ticket.type = ticket_type.id')
            .where('route.source_airport_id = :src', {src: args.source})
            .andWhere('route.destination_airport_id = :dst', {dst: args.destination})
            .andWhere('departure_time >= :dtime', {dtime: args.startDate})
            .andWhere('arrival_time <= :atime', {atime: args.endDate})
            .andWhere('ticket_type.price <= :price', {price: args.maxPrice})
            .limit(args.limit)
            .skip(args.skip)
            .groupBy('flight.id')
            .having('COUNT(*) >= :amount', {amount: args.amount});

        switch (args.sort) {
            case 'price':
                query = query.orderBy('min_price', args.order);
                break;
            case 'departure':
                query = query.orderBy('departure_time', args.order);
                break;
            case 'time':
                query = query.orderBy('arrival_time - departure_time', args.order);
                break;
            case 'arrival':
                query = query.orderBy('arrival_time', args.order);
                break;
        }
        return query.execute();
    }

    static async connecting(args: FlightSearch) {
        let query = super.qb('f1')
            .select('f1')
            .addSelect('f2')
            .addSelect('r1')
            .addSelect('r2')
            .addSelect('(t1.price + t2.price)', 'min_price')
            .innerJoin(Route, 'r1',
                'r1.id = f1.route_id')
            .innerJoin('flight', 'f2',
                'f2.route_id != f1.route_id AND f1.arrival_time < f2.departure_time')
            .innerJoin(Route, 'r2',
                'r2.id = f2.route_id AND r1.destination_airport_id = r2.source_airport_id')
            .innerJoin((qb) => {
                return qb.select('COUNT(*)', 'total')
                    .addSelect('MIN(tt.price)', 'price')
                    .addSelect('tt.flight_id')
                    .from(Ticket, 'ticket')
                    .innerJoin(TicketType, 'tt', 'ticket.type = tt.id')
                    .where('tt.price < :price', {price: args.maxPrice})
                    .groupBy('tt.flight_id')
            }, 't1', 't1.flight_id = f1.id')
            .innerJoin((qb) => {
                return qb.select('COUNT(*)', 'total')
                    .addSelect('MIN(tt.price)', 'price')
                    .addSelect('tt.flight_id')
                    .from(Ticket, 'ticket')
                    .innerJoin(TicketType, 'tt', 'ticket.type = tt.id')
                    .where('tt.price < :price', {price: args.maxPrice})
                    .groupBy('tt.flight_id')
            }, 't2', 't2.flight_id = f2.id')
            .where('r1.source_airport_id = :src', {src: args.source})
            .andWhere('r2.destination_airport_id = :dst', {dst: args.destination})
            .andWhere('f1.departure_time >= :dtime', {dtime: args.startDate})
            .andWhere('f2.arrival_time <= :atime', {atime: args.endDate})
            .andWhere('t1.price + t2.price < :price', {price: args.maxPrice})
            .andWhere('t1.total >= :amount', {amount: args.amount})
            .andWhere('t2.total >= :amount', {amount: args.amount})
            .andWhere('EXTRACT(EPOCH FROM (f2.departure_time - f1.arrival_time)) / 60 >= :gap', {gap: args.gap})
            .limit(args.limit)
            .skip(args.skip)
            .groupBy('f1.id')
            .addGroupBy('f2.id')
            .addGroupBy('r1.id')
            .addGroupBy('r2.id')
            .addGroupBy('min_price')

        switch (args.sort) {
            case 'price':
                query = query.orderBy('min_price', args.order);
                break;
            case 'departure':
                query = query.orderBy('f1.departure_time', args.order);
                query = query.addOrderBy('f2.departure_time', args.order);
                break;
            case 'time':
                query = query.orderBy('f2.arrival_time - f1.departure_time', args.order);
                break;
            case 'arrival':
                query = query.orderBy('f2.arrival_time', args.order);
                query = query.addOrderBy('f1.arrival_time', args.order);
                break;
        }
        return query.execute();
    }

    static async search(args: FlightSearch) {
        args.source = args.source.toUpperCase();
        args.destination = args.destination.toUpperCase();
        return {
            direct: await this.direct(args),
            connecting: await this.connecting(args)
        };
    }
};
