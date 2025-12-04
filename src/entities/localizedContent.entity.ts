import {Column, JoinColumn, OneToMany} from 'typeorm';
import Content from "./content.entity";

export default abstract class LocalizedContent extends Content {
    @Column({type: 'real'})
    latitude: number;

    @Column({type: 'real'})
    longitude: number;

    static editable() {
        return Content.editable().concat(['latitude', 'longitude']);
    }
}
