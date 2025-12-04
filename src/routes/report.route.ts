import BaseRoute from './base';
import ReportController, {
    ReportCommentController,
    ReportEventController,
    ReportPostController
} from "../controllers/report.controller";

export default class ReportRoute extends BaseRoute {
    static controller = ReportController;
    static route = '/report';
}

export class ReportCommentRoute extends BaseRoute {
    static controller = ReportCommentController;
    static route = '/post/comment/report';
}

export class ReportEventRoute extends BaseRoute {
    static controller = ReportEventController;
    static route = '/event/report';
}

export class ReportPostRoute extends BaseRoute {
    static controller = ReportPostController;
    static route = '/post/report';
}