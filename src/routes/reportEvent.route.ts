import BaseRoute from './base';
import ReportEventController from "../controllers/reportEvent.controller";

export default class ReportEventRoute extends BaseRoute {
    static controller = ReportEventController;
    static route = '/report-event';
}
