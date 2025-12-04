import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn
} from 'typeorm';
import User from "./user.entity";

export default abstract class Report {
    @PrimaryGeneratedColumn()
    id: number

    @Column()
    reason: string;

    @ManyToOne(() => User, user => user.id)
    @JoinColumn({name: 'author_id'})
    author: User;

    @DeleteDateColumn()
    deleted_at: Date;

    @CreateDateColumn()
    created_at: Date;

    static editable() {
        return ['reason'];
    }
}
