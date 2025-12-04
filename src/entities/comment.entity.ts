import {Entity} from 'typeorm';
import Content from "./content.entity";

@Entity()
export default class Comment extends Content {
}
