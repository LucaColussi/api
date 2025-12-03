import {Column, CreateDateColumn, DeleteDateColumn, Entity} from 'typeorm';
import LocalizedContent from "./localizedContent.entity";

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

    @DeleteDateColumn()
    deleted_at: Date;

    @CreateDateColumn()
    created_at: Date;

    static editable() {
        return LocalizedContent.editable().concat(['category']);
    }
}
