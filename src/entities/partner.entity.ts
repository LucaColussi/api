import {Entity} from 'typeorm';
import User from "./user.entity";

@Entity()
export default class Partner extends User {
}
