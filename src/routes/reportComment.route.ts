import BaseRoute from './base';
import ReportCommentController from "../controllers/reportComment.controller";

export default class ReportCommentRoute extends BaseRoute {
    static controller = ReportCommentController;
    static route = '/report-comment';
}
