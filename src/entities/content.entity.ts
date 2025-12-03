import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    JoinColumn,
    JoinTable,
    ManyToMany,
    ManyToOne,
    PrimaryGeneratedColumn
} from 'typeorm';
import User from "./user.entity";

export default abstract class Content {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    description: string;

    @ManyToMany(() => User)
    @JoinTable({name: 'votes'})
    votes: User[];

    @ManyToOne(() => User, user => user.id)
    @JoinColumn({name: 'author_id'})
    author: User;

    @DeleteDateColumn()
    deleted_at: Date;

    @CreateDateColumn()
    created_at: Date;

    static editable() {
        return ['description'];
    }
}
