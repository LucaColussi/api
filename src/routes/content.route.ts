import {Request, Response} from 'express';
import {HttpStatusCode} from '../utils/httpStatusCode';
import BaseRoute from "./base";
import ContentController from "../controllers/content.controller";
import MediaController from '../controllers/media.controller';

export default abstract class ContentRoute extends BaseRoute {
    static override controller = ContentController;

    static override parseGetAll(req: Request) {
        const args = super.parseGetAll(req);
        args.relations = { author: ['id', 'role', 'username'], media: ['id'] };
        return args;
    }

    static override getOneCondition(req: Request) {
        const args = super.getOneCondition(req);
        if (req.method === 'GET') args.relations = { author: ['id', 'role', 'username'], media: ['id'] };
        return args;
    }

    static override async getAll(req: Request, res: Response) {
        try {
            const [data, total] = await this.controller.getAllContent(this.parseGetAll(req), req.user?.id);
            if (total > 0) {
                for (const content of data) {
                    // @ts-ignore
                    if (content.media) content.media = await MediaController.getMedia(content.id);
                }
            }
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
            // @ts-ignore
            if (data.media) data.media = await MediaController.getMedia(data.id);
            return res.status(HttpStatusCode.OK).json(data);
        } catch (err) {
            return res.status(HttpStatusCode.BadRequest).json({error: (err as Error).message});
        }
    }

    static async setVote(req: Request, res: Response) {
        try {
            if (req.method === 'POST') {
                await this.controller.insertVote(parseInt(req.params.id), req.user!.id);
                return res.sendStatus(HttpStatusCode.OK);
            } else if (req.method === 'DELETE') {
                await this.controller.removeVote(parseInt(req.params.id), req.user!.id);
                return res.sendStatus(HttpStatusCode.OK);
            }
        } catch (error) {
            return res.sendStatus(HttpStatusCode.NotFound);
        }
    }
}
