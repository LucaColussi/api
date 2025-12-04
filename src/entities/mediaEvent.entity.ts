import {Entity, ManyToOne} from 'typeorm';
import Media from "./media.entity";
import Event from "./event.entity";

@Entity()
export default class MediaEvent extends Media {
    @ManyToOne(() => Event, event => event.media)
    content: Event
}
