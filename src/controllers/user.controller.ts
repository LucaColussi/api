import {User} from '../entities/user.entity'
import BaseController from './base';

export default class UserController extends BaseController {
    static entity: any = User;
}
