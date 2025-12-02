import Airport from '../entities/airport.entity'
import BaseController from './base';

export default class AirportController extends BaseController {
    static entity: any = Airport;
    static pk = 'icao';
}
