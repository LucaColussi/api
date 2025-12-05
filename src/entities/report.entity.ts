import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
} from 'typeorm';
import User from "./user.entity";
import Content from "./content.entity";

@Entity()
export default abstract class Report {
    @PrimaryGeneratedColumn()
    id: number

    @Column({length: 1000})
    reason: string;

    @ManyToOne(() => User)
    @JoinColumn({name: 'author_id'})
    author: User;

    @ManyToOne(() => Content)
    @JoinColumn({name: 'content_id'})
    content: Content;

    @DeleteDateColumn()
    deleted_at: Date;

    @CreateDateColumn()
    created_at: Date;

    static editable() {
        return ['reason'];
    }
}