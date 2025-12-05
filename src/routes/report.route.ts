import BaseRoute from './base';
import ReportController from "../controllers/report.controller";

export default class ReportRoute extends BaseRoute {
    static controller = ReportController;
    static route = '/report';
}
