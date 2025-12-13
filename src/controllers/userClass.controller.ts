import UserClass from '../entities/user.entity'
import BaseController from './base';

export default class UserClassController extends BaseController {
    static entity: any = UserClass;
}
