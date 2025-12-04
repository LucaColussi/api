import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    TableInheritance
} from 'typeorm';
import User from "./user.entity";

@Entity()
@TableInheritance({column: {type: "varchar", name: "type"}})
export default class Content {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({length: 2000})
    description: string;

    @ManyToOne(() => User)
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
