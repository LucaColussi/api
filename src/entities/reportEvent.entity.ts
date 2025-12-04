import {Entity, JoinColumn, ManyToOne} from 'typeorm';
import Event from "./event.entity";
import Report from "./report.entity";

@Entity()
export default class ReportEvent extends Report {
    @ManyToOne(() => Event, content => content.id)
    @JoinColumn({name: 'content_id'})
    content: Event;
}
