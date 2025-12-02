import Admin from '../entities/admin.entity'
import BaseController from './base';

export default class AdminController extends BaseController {
    static entity: any = Admin;
}
