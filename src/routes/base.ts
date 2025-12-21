import {Request, Response, Router} from 'express';
import BaseController from '../controllers/base';
import {auth} from "../middlewares/auth.middleware";
import {UserRole} from "../dtos/user.dto";
import {HttpStatusCode} from '../utils/httpStatusCode';
import {FindManyOptions} from "typeorm/find-options/FindManyOptions";
import {data} from "../dtos/data.dto";

export default abstract class BaseRoute {
    static controller = BaseController;
    static route: string;

    static getOneCondition(req: Request): { [where: string]: any } {
        return {where: {[this.controller.pk]: req.params.id}};
    }

    static parseGetAll(req: Request): FindManyOptions {
        let skip = parseInt(req.query.skip as string || '0');
        if (skip < 0) skip = 0;
        let take = parseInt(req.query.limit as string || '20');
        if (take <= 0) take = 20;
        const sort = req.query.sort as string;
        let order = req.query.order as string;
        const args: data = {skip, take};
        if (order) order = order.toUpperCase();
        if (order !== 'DESC') order = 'ASC';
        if (sort) args.order = {[sort]: order};
        else args.order = {[this.controller.pk]: order};
        // args.loadRelationIds = true;
        return args;
    }

    static async insertGuard(req: Request): Promise<object> {
        return req.body;
    }

    static async updateGuard(req: Request): Promise<any> {
        const obj: data = {};
        for (const key in req.body) {
            if (this.controller.entity.editable().includes(key))
                obj[key] = req.body[key];
        }
        return obj;
    }

    static async getAll(req: Request, res: Response) {
        try {
            const [data, total] = await this.controller.getAll(this.parseGetAll(req));
            res.header('Total-Items', total.toString());
            return res.status(HttpStatusCode.OK).json(data);
        } catch (err) {
            return res.status(HttpStatusCode.BadRequest).json({error: (err as Error).message});
        }
    }

    static async getOne(req: Request, res: Response) {
        try {
            const data = await this.controller.getOne(this.getOneCondition(req));
            if (!data) return res.sendStatus(HttpStatusCode.NotFound);
            return res.status(HttpStatusCode.OK).json(data);
        } catch (err) {
            return res.status(HttpStatusCode.BadRequest).json({error: (err as Error).message});
        }
    }

    static async insert(req: Request, res: Response) {
        try {
            const data = await this.insertGuard(req);
            if (!data) return res.sendStatus(HttpStatusCode.BadRequest);
            const result = await this.controller.insert(data);
            if (!result) return res.sendStatus(HttpStatusCode.Conflict);
            return res.status(HttpStatusCode.Created).json(result);
        } catch (err) {
            return res.status(HttpStatusCode.BadRequest).json({error: (err as Error).message});
        }
    }

    static async update(req: Request, res: Response) {
        try {
            const partial = await this.updateGuard(req);
            if (!partial) return res.sendStatus(HttpStatusCode.BadRequest);
            const data = await this.controller.update(this.getOneCondition(req), partial);
            if (!data) return res.sendStatus(HttpStatusCode.NotFound);
            return res.status(HttpStatusCode.OK).json(data);
        } catch (err) {
            return res.status(HttpStatusCode.BadRequest).json({error: (err as Error).message});
        }
    }

    static async remove(req: Request, res: Response) {
        try {
            const data = await this.controller.remove(this.getOneCondition(req));
            if (!data) return res.sendStatus(HttpStatusCode.NotFound);
            return res.status(HttpStatusCode.OK).json(data);
        } catch (err) {
            return res.status(HttpStatusCode.BadRequest).json({error: (err as Error).message});
        }
    }

    static setRoutes(router: Router) {
        router.route(`${this.route}s`).get(this.getAll.bind(this));
        router.route(`${this.route}/:id`).get(this.getOne.bind(this));
        router.route(this.route).post(auth([UserRole.admin]), this.insert.bind(this));
        router.route(`${this.route}/:id`).put(auth([UserRole.admin]), this.update.bind(this));
        router.route(`${this.route}/:id`).delete(auth([UserRole.admin]), this.remove.bind(this));
    }
}
