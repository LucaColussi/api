import BaseController from './base';
import Report from '../entities/report.entity'

export default class ReportController extends BaseController {
    static entity: any = Report;
}
