import ContentRoute from "./content.route";
import LocalizedContentController from "../controllers/localizedContent.controller";
import {Request, Response} from "express";
import MediaController from "../controllers/media.controller";
import {HttpStatusCode} from "../utils/httpStatusCode";
import LocalizedContent from "../entities/localizedContent.entity";

export default class LocalizedContentRoute extends ContentRoute {
    static controller = LocalizedContentController;

    static override async getAll(req: Request, res: Response) {
        try {
            const [data, total] = await this.controller.getAllContent(this.parseGetAll(req), req.user?.id);
            for (const lc of data) (lc as LocalizedContent).media = await MediaController.getMedia(lc.id);
            res.header('Total-Items', total.toString());
            return res.status(HttpStatusCode.OK).json(data);
        } catch (err) {
            return res.status(HttpStatusCode.BadRequest).json({error: (err as Error).message});
        }
    }

    static override async getOne(req: Request, res: Response) {
        try {
            const data = await this.controller.getOneContent(this.getOneCondition(req), req.user?.id);
            if (!data) return res.sendStatus(HttpStatusCode.NotFound);
            (data as LocalizedContent).media = await MediaController.getMedia(data.id);
            return res.status(HttpStatusCode.OK).json(data);
        } catch (err) {
            return res.status(HttpStatusCode.BadRequest).json({error: (err as Error).message});
        }
    }

}