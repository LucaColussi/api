import ContentRoute from "./content.route";
import LocalizedContentController from "../controllers/localizedContent.controller";
import {Request, Response} from "express";
import MediaController from "../controllers/media.controller";
import {HttpStatusCode} from "../utils/httpStatusCode";
import LocalizedContent from "../entities/localizedContent.entity";
import { notifyNearbyClients } from "../utils/socket.util";

export default class LocalizedContentRoute extends ContentRoute {
    static controller = LocalizedContentController;

    static override parseGetAll(req: Request) {
        const args: any = super.parseGetAll(req);
        if (req.query.latitude && req.query.longitude) {
            args.latitude = parseFloat(req.query.latitude as string);
            args.longitude = parseFloat(req.query.longitude as string);
        }
        return args;
    }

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

    static override async insert(req: Request, res: Response) {
        try {
            const data = await this.insertGuard(req);
            if (!data) return res.sendStatus(HttpStatusCode.BadRequest);
            const result = await this.controller.insert(data);
            if (!result) return res.sendStatus(HttpStatusCode.Conflict);
            const args = this.getOneCondition(req);
            args.where = { id: result.id };
            const content: any = await this.controller.getOneContent(args);
            notifyNearbyClients(content);
            return res.status(HttpStatusCode.Created).json(result);
        } catch (err) {
            return res.status(HttpStatusCode.BadRequest).json({error: (err as Error).message});
        }
    }
}