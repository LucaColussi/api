import Airline from '../entities/airline.entity'
import BaseController from './base';
import {FindOneOptions} from "typeorm/find-options/FindOneOptions";

export default class AirlineController extends BaseController {
    static entity: any = Airline;

    static async remove(args: FindOneOptions) {
        return super.softRemove(args);
    }
}
