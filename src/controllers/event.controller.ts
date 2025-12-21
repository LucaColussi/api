import Event from '../entities/event.entity'
import ContentController from "./content.controller";
import {FindOneOptions} from "typeorm/find-options/FindOneOptions";

export default class EventController extends ContentController {
    static entity: any = Event;

    static override getQuery(alias: string, args: FindOneOptions, userID?: number) {
        let qb = this.qb(alias)
            .loadRelationCountAndMap(`${alias}.votes_count`, `${alias}.votes`)
            .loadRelationCountAndMap(`${alias}.participants_count`, `${alias}.participants`);
        if (userID) {
            qb = qb.loadRelationCountAndMap(
                `${alias}.has_voted`,
                `${alias}.votes`,
                'vote',
                (subQb) => subQb.where({id: userID})
            );
            qb = qb.loadRelationCountAndMap(
                `${alias}.is_participate`,
                `${alias}.participants`,
                'participants',
                (subQb) => subQb.where({id: userID})
            );
        }
        if (args.relations) {
            if (Array.isArray(args.relations)) {
                args.relations.forEach(rel => qb = qb.leftJoinAndSelect(`${alias}.${rel}`, rel));
            } else {
                Object.entries(args.relations).forEach(([rel, fields]) => {
                    qb = qb.leftJoin(`${alias}.${rel}`, rel);
                    if (Array.isArray(fields)) {
                        qb = qb.addSelect(fields.map(f => `${rel}.${f}`));
                    } else {
                        qb = qb.addSelect(rel);
                    }
                });
            }
        }
        return qb;
    }

    static async insertParticipation(contentID: number, userID: number) {
        const event: Event = <Event> await this.getOneContent({where: {id: contentID}}, userID);
        if (!event) return false;
        if (event.is_participate) return true;
        const now = new Date();
        if (now >= event.start_date) return false;
        if (event.participants_count >= event.max_participants) return false;
        return this.qb()
            .relation('participants')
            .of(contentID)
            .add(userID);
    }

    static async removeParticipation(contentID: number, userID: number) {
        const event: Event = <Event> await this.getOneContent({where: {id: contentID}}, userID);
        if (!event) return false;
        if (!event.is_participate) return true;
        const now = new Date();
        if (now >= event.start_date) return false;
        return this.qb('event')
            .relation('participants')
            .of(contentID)
            .remove(userID);
    }
}
