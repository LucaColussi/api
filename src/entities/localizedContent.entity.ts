import {
    BeforeInsert,
    BeforeUpdate,
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Index,
    PrimaryGeneratedColumn
} from 'typeorm';
import Content from "./content.entity";

export default abstract class LocalizedContent extends Content {
    @Column({type: 'real'})
    latitude: number;

    @Column({type: 'real'})
    longitude: number;

    @OneToMany(() => Media, media => media.content)
    @JoinColumn({name: 'media_id'})
    media: Media[];

    static editable() {
        return Content.editable().concat(['latitude', 'longitude']);
    }
}
