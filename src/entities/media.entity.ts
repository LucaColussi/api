import {
    BeforeInsert,
    BeforeUpdate,
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Index,
    PrimaryGeneratedColumn
} from 'typeorm';
import LocalizedContent from "./localizedContent.entity";

@Entity()
export default class Media {
    @PrimaryGeneratedColumn()
    id: number

    @Column()
    url: string

    @ManyToOne(() => LocalizedContent, content => content.media)
    content: LocalizedContent
}
