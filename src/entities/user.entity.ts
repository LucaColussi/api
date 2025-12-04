import {
    BeforeInsert,
    BeforeUpdate,
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    Index,
    PrimaryGeneratedColumn
} from 'typeorm';
import bcrypt from "bcrypt";

// TODO: check if name user gives any problems with postgres
@Entity()
export default class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Index()
    @Column({unique: true})
    username: string;

    @Index()
    @Column({unique: true})
    email: string;

    @Column({select: false})
    password: string;

    @DeleteDateColumn()
    deleted_at: Date;

    @CreateDateColumn()
    created_at: Date;

    static editable() {
        return ['username', 'email', 'password'];
    }

    @BeforeInsert()
    @BeforeUpdate()
    sanitizeCredentials() {
        this.username = this.username.toLowerCase();
        this.email = this.email.toLowerCase();
        this.password = bcrypt.hashSync(this.password, 12);
    }

    async checkPassword(p: string) {
        return await bcrypt.compare(p, this.password);
    }
}
