import {User} from '../entities/user.entity'
import BaseController from './base';
import {FindOneOptions} from "typeorm/find-options/FindOneOptions";

export default class UserController extends BaseController {
    static entity: any = User;

    static override async remove(args: FindOneOptions) {
        return super.softRemove(args);
    }
}
