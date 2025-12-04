import {ChildEntity, Column, OneToMany, TableInheritance} from 'typeorm';
import Content from "./content.entity";
import Comment from "./comment.entity";
import Media from "./media.entity";

@ChildEntity()
@TableInheritance({column: {type: "varchar", name: "type_localized"}})
export default class LocalizedContent extends Content {
    @Column({type: 'real'})
    latitude: number;

    @Column({type: 'real'})
    longitude: number;

    @OneToMany(() => Comment, comment => comment.content)
    comments: Comment[];

    @OneToMany(() => Media, media => media.content)
    media: Media[];

    static editable() {
        return Content.editable().concat(['latitude', 'longitude']);
    }
}
