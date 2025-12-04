import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinColumn,
    JoinTable,
    ManyToMany,
    OneToMany
} from 'typeorm';
import LocalizedContent from "./localizedContent.entity";
import MediaEvent from "./mediaEvent.entity";
import User from "./user.entity";

export enum EventCategoryType {
    LEARNING = 'learning',
    CLEANING = 'cleaning',
    OTHER = 'other',
}

@Entity()
export default class Event extends LocalizedContent {
    @Column({
        type: 'enum',
        enum: EventCategoryType,
        default: EventCategoryType.CLEANING,
    })
    category: EventCategoryType;

    @OneToMany(() => MediaEvent, media => media.content)
    @JoinColumn({name: 'media_id'})
    media: MediaEvent[];

    @ManyToMany(() => User)
    @JoinTable({name: 'event_votes'})
    votes: User[];

    @ManyToMany(() => User)
    @JoinTable({name: 'participants'})
    participants: User[];

    @Column({type: 'int'})
    max_participants: number;

    @Column()
    start_date: Date;

    @Column()
    end_date: Date;

    @DeleteDateColumn()
    deleted_at: Date;

    @CreateDateColumn()
    created_at: Date;

    static editable() {
        return LocalizedContent.editable().concat(['start_date', 'end_date', 'category', 'max_participants']);
    }
}
