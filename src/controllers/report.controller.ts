import BaseController from './base';
import Report, {ReportComment, ReportEvent, ReportPost} from '../entities/report.entity'

export default class ReportController extends BaseController {
    static entity: any = Report;
}

export class ReportCommentController extends BaseController {
    static entity: any = ReportComment;
}

export class ReportEventController extends BaseController {
    static entity: any = ReportEvent;
}

export class ReportPostController extends BaseController {
    static entity: any = ReportPost;
}
