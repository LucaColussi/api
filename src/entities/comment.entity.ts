import {
    BeforeInsert,
    BeforeUpdate,
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Index,
    PrimaryGeneratedColumn
} from 'typeorm';
import Content from "./content.entity";

@Entity()
export default class Comment extends Content {}
