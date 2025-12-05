import {Column, Entity, ManyToOne, PrimaryGeneratedColumn} from 'typeorm';
import LocalizedContent from "./localizedContent.entity";

@Entity()
export default abstract class Media {
    @PrimaryGeneratedColumn()
    id: number

    @Column({length: 500})
    url: string

    @ManyToOne(() => LocalizedContent, event => event.media)
    content: LocalizedContent

    static editable() {
        return [];
    }
}
