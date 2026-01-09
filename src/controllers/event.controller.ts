import Event from '../entities/event.entity'
import LocalizedContentController from "./localizedContent.controller";

export default class EventController extends LocalizedContentController {
    static entity: any = Event;

    static override getQuery(alias: string, args: any, userID?: number) {
        let qb = super.getQuery(alias, args, userID)
            .loadRelationCountAndMap(`${alias}.participants_count`, `${alias}.participants`);
        if (userID) {
            qb = qb.loadRelationCountAndMap(
                `${alias}.is_participating`,
                `${alias}.participants`,
                'participants',
                (subQb) => subQb.where({id: userID})
            );
        }
        if (args.participantId) {
            qb = qb.innerJoin(`${alias}.participants`, 'participant', 'participant.id = :participantId', { participantId: args.participantId });
        }
        return qb;
    }

    static async insertParticipation(contentID: number, userID: number) {
        const event: Event = <Event> await this.getOneContent({where: {id: contentID}}, userID);
        console.log('event:', JSON.stringify(event));
        if (!event) return false;
        console.log('is_participating:', event.is_participating);
        if (event.is_participating) return true;
        const now = new Date();
        console.log('now:', now, 'start_date:', new Date(event.start_date));
        if (now >= new Date(event.start_date)) return false;
        console.log('participants_count:', event.participants_count, 'max_participants:', event.max_participants);
        if (event.participants_count >= event.max_participants) return false;
        console.log('adding participation');
        return this.qb()
            .relation('participants')
            .of(contentID)
            .add(userID);
    }

    static async removeParticipation(contentID: number, userID: number) {
        const event: Event = <Event> await this.getOneContent({where: {id: contentID}}, userID);
        if (!event) return false;
        if (!event.is_participating) return true;
        const now = new Date();
        if (now >= new Date(event.start_date)) return false;
        return this.qb('event')
            .relation('participants')
            .of(contentID)
            .remove(userID);
    }
}
