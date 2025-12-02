import Route from '../entities/route.entity'
import BaseController from './base';
import {data} from "../dtos/data.dto";

export default class RouteController extends BaseController {
    static entity: any = Route;

    static override async insert(obj: data) {
        const route = await this.getOne({where: obj});
        if (route) return route;
        return super.insert(obj);
    }
}
