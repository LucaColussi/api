import BaseRoute from './base';
import ReportPostController from "../controllers/reportPost.controller";

export default class ReportPostRoute extends BaseRoute {
    static controller = ReportPostController;
    static route = '/report-post';
}
