import {FindManyOptions} from "typeorm/find-options/FindManyOptions";
import {FindOneOptions} from "typeorm/find-options/FindOneOptions";
import BaseController from "./base";
import Content from "../entities/content.entity";

export default class ContentController extends BaseController {
    static entity: any = Content;

    static override async remove(args: FindOneOptions) {
        return super.softRemove(args);
    }

    static getQuery(alias: string, args: FindOneOptions, userID?: number) {
        let qb = this.qb(alias)
            .loadRelationCountAndMap(`${alias}.votes_count`, `${alias}.votes`);

        if (userID) {
            qb = qb.loadRelationCountAndMap(
                `${alias}.has_voted`,
                `${alias}.votes`,
                'vote',
                (subQb) => subQb.where({id: userID})
            );
        }
        if (args.relations) {
            if (Array.isArray(args.relations)) {
                args.relations.forEach(rel => qb = qb.leftJoinAndSelect(`${alias}.${rel}`, rel));
            } else {
                Object.entries(args.relations).forEach(([rel, fields]) => {
                    qb = qb.leftJoin(`${alias}.${rel}`, rel);
                    if (Array.isArray(fields)) {
                        qb = qb.addSelect(fields.map(f => `${rel}.${f}`));
                    } else {
                        qb = qb.addSelect(rel);
                    }
                });
            }
        }
        if (args.where) qb = qb.where(args.where);
        
        return qb;
    }

    static async getAllContent(args: FindManyOptions, userID?: number): Promise<[Content[], number]> {
        const alias = 'content';
        let qb = this.getQuery(alias, args, userID);

        if (args.order) {
            const aliasedOrder = Object.fromEntries(
                Object.entries(args.order).map(([key, value]) => [`${alias}.${key}`, value])
            );
            qb = qb.orderBy(aliasedOrder as {});
        }
        if (args.skip) qb = qb.skip(args.skip);
        if (args.take) qb = qb.take(args.take);

        const [results, count] = await qb.getManyAndCount();
        results.forEach(item => item.has_voted = Boolean(item.has_voted));
        return [results, count];
    }

    static async getOneContent(args: FindOneOptions, userID?: number): Promise<Content> {
        let qb = this.getQuery('content', args, userID).where(args.where!);
        const result = await qb.getOne();
        if (result) result.has_voted = Boolean(result.has_voted);
        return result;
    }

    static async insertVote(contentID: number, userID: number) {
        return this.qb('content')
            .relation('votes')
            .of(contentID)
            .add(userID);
    }

    static async removeVote(contentID: number, userID: number) {
        return this.qb('content')
            .relation('votes')
            .of(contentID)
            .remove(userID);
    }
}
