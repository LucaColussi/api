import {Entity, ManyToMany, JoinTable} from 'typeorm';
import Content from "./content.entity";
import User from "./user.entity";

@Entity()
export default class Comment extends Content {
    @ManyToMany(() => User)
    @JoinTable({name: 'comment_votes'})
    votes: User[];
}
