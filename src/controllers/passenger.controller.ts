import Passenger from '../entities/passenger.entity'
import BaseController from './base';
import {FindOneOptions} from 'typeorm';

export default class PassengerController extends BaseController {
    static entity: any = Passenger;

    static async remove(args: FindOneOptions) {
        return super.softRemove(args);
    }
}
