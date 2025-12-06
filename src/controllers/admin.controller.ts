import {Admin} from '../entities/user.entity'
import BaseController from './base';

export default class AdminController extends BaseController {
    static entity: any = Admin;
}
