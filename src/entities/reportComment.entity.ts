import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn
} from 'typeorm';
import User from "./user.entity";

//import Content from "./content.entity";
//    @ManyToOne(() => Content, content => content.id)
//    @JoinColumn({name: 'content_id'})
//    content: Content;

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
