import {Partner} from '../entities/user.entity'
import BaseController from './base';
import {FindOneOptions} from "typeorm/find-options/FindOneOptions";

export default class PartnerController extends BaseController {
    static entity: any = Partner;

    static override async remove(args: FindOneOptions) {
        return super.softRemove(args);
    }
}
