import {ChildEntity, Column, JoinColumn, JoinTable, ManyToMany, ManyToOne, PrimaryGeneratedColumn} from 'typeorm';
import User from "./user.entity";
import Content from "./content.entity";
import LocalizedContent from "./localizedContent.entity";

@ChildEntity()
export default class Comment extends Content {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({length: 1000})
    description: string;

    @ManyToOne(() => User)
    @JoinColumn({name: 'author_id'})
    author: User;

    @ManyToMany(() => User)
    @JoinTable({name: 'comment_votes'})
    votes: User[];

    @ManyToOne(() => LocalizedContent, content => content.comments)
    content: LocalizedContent;

    static editable() {
        return ['description'];
    }
}