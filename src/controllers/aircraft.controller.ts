import Aircraft from '../entities/aircraft.entity'
import BaseController from './base';

export default class AircraftController extends BaseController {
    static entity: any = Aircraft;
    static pk = 'icao';
}
