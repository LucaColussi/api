import {Entity, JoinColumn, ManyToOne} from 'typeorm';
import Event from "./event.entity";

@Entity()
export default class ReportEvent {
    @ManyToOne(() => Event, content => content.id)
    @JoinColumn({name: 'content_id'})
    content: Event;
}
