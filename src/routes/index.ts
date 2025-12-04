import {Application, Request, Response, Router} from 'express';
import {HttpStatusCode} from "../utils/httpStatusCode";
import AuthRoute from "./auth.route";
import AdminRoute from "./admin.route";
import CommentRoute from "./comment.route";
import EventRoute from "./event.route";
import MediaEventRoute from "./mediaEvent.route";
import MediaPostRoute from "./mediaPost.route";
import PartnerRoute from "./partner.route";
import PostRoute from "./post.route";
import ReportCommentRoute from "./reportComment.route";
import ReportEventRoute from "./reportEvent.route";
import ReportPostRoute from "./reportPost.route";
import UserRoute from "./user.route";

export const setRoutes = (app: Application) => {
    const router = Router();
    AdminRoute.setRoutes(router);
    CommentRoute.setRoutes(router);
    EventRoute.setRoutes(router);
    MediaEventRoute.setRoutes(router);
    MediaPostRoute.setRoutes(router);
    PartnerRoute.setRoutes(router);
    PostRoute.setRoutes(router);
    ReportCommentRoute.setRoutes(router);
    ReportEventRoute.setRoutes(router);
    ReportPostRoute.setRoutes(router);
    UserRoute.setRoutes(router);

    router.route('/').get((req: Request, res: Response) => res.status(HttpStatusCode.OK).json({
        api_version: "1.0",
        endpoints: []
    }));

    AuthRoute.setRoutes(router);

    for (const r of router.stack) {
        console.log(`[${r.method}] ${r.route?.path}, params: (${r.params})`);
    }

    app.use('/api', router);
}
