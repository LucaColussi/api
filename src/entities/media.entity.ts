import {Column, ManyToOne, PrimaryGeneratedColumn} from 'typeorm';

export default abstract class Media {
    @PrimaryGeneratedColumn()
    id: number

    @Column()
    url: string

    static editable() {
        return [];
    }
}
