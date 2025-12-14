import UserClass from '../entities/user.entity'
import BaseController from './base';
import {FindOneOptions} from "typeorm/find-options/FindOneOptions";

export default class UserClassController extends BaseController {
    static entity: any = UserClass;

    static override async remove(args: FindOneOptions) {
        return super.softRemove(args);
    }
}
