import {Application, Request, Response, Router} from 'express';
import {HttpStatusCode} from "../utils/httpStatusCode";
import AuthRoute from "./auth.route";
import AdminRoute from "./admin.route";
import CommentRoute from "./comment.route";
import EventRoute from "./event.route";
import MediaRoute from "./media.route";
import PartnerRoute from "./partner.route";
import PostRoute from "./post.route";
import ReportRoute from "./report.route";
import UserRoute from "./user.route";
import UserClassRoute from "./userClass.route";

export const setRoutes = (app: Application) => {
    const router = Router();

    AuthRoute.setRoutes(router);

    AdminRoute.setRoutes(router);
    CommentRoute.setRoutes(router);
    EventRoute.setRoutes(router);
    MediaRoute.setRoutes(router);
    PartnerRoute.setRoutes(router);
    PostRoute.setRoutes(router);
    ReportRoute.setRoutes(router);
    UserRoute.setRoutes(router);
    UserClassRoute.setRoutes(router);

    router.route('/').get((req: Request, res: Response) => res.status(HttpStatusCode.OK).json({
        api_version: "1.0",
        endpoints: ['test']
    }));

    app.use('/api', router);
}
