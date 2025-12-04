import {Column, ManyToMany, JoinTable, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, OneToMany} from 'typeorm';
import LocalizedContent from "./localizedContent.entity";
import MediaPost from "./mediaPost.entity";
import User from "./user.entity";

export enum PostCategoryType {
    HURRICANE = 'hurricane',
    FLOOD = 'flood',
    FIRE = 'fire',
    EARTHQUAKE = 'earthquake',
    OTHER = 'other',
}

@Entity()
export default class Post extends LocalizedContent {
    @Column({
        type: 'enum',
        enum: PostCategoryType,
        default: PostCategoryType.FLOOD,
    })
    category: PostCategoryType;

    @OneToMany(() => MediaPost, media => media.content)
    @JoinColumn({name: 'media_id'})
    media: MediaPost[];

    @ManyToMany(() => User)
    @JoinTable({name: 'post_votes'})
    votes: User[];

    @DeleteDateColumn()
    deleted_at: Date;

    @CreateDateColumn()
    created_at: Date;

    static editable() {
        return LocalizedContent.editable().concat(['category']);
    }
}
