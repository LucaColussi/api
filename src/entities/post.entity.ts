import {ChildEntity, Column, JoinTable, ManyToMany} from 'typeorm';
import LocalizedContent from "./localizedContent.entity";
import User from "./user.entity";

export enum PostCategoryType {
    HURRICANE = 'hurricane',
    FLOOD = 'flood',
    FIRE = 'fire',
    EARTHQUAKE = 'earthquake',
    OTHER = 'other',
}

@ChildEntity()
export default class Post extends LocalizedContent {
    @Column({
        type: 'enum',
        enum: PostCategoryType,
        default: PostCategoryType.FLOOD,
    })
    category: PostCategoryType;

    @ManyToMany(() => User)
    @JoinTable({name: 'post_votes'})
    votes: User[];

    static editable() {
        return LocalizedContent.editable().concat(['category']);
    }
}
