import {FindManyOptions} from "typeorm/find-options/FindManyOptions";
import {FindOneOptions} from "typeorm/find-options/FindOneOptions";
import BaseController from "./base";
import Content from "../entities/content.entity";

export default class ContentController extends BaseController {
    static override async remove(args: FindOneOptions) {
        return super.softRemove(args);
    }

    static async getAllContent(args: FindManyOptions, userID?: number): Promise<[Content[], number]> {
        const alias = 'content';
        let qb = this.qb(alias)
            .loadRelationCountAndMap(`${alias}.votes_count`, `${alias}.votes`)
            .loadAllRelationIds({relations: ['author']});

        if (userID) {
            qb = qb.loadRelationCountAndMap(
                `${alias}.has_voted`,
                `${alias}.votes`,
                'vote',
                (subQb) => subQb.where({id: userID})
            );
        }
        // if (args.relations) {
        //     const relations = Array.isArray(args.relations) ? args.relations : Object.keys(args.relations);
        //     relations.forEach(rel => qb = qb.leftJoinAndSelect(`${alias}.${rel}`, rel));
        // }
        if (args.order) qb = qb.orderBy(args.order as any);
        if (args.skip) qb = qb.skip(args.skip);
        if (args.take) qb = qb.take(args.take);

        const [results, count] = await qb.getManyAndCount();
        results.forEach(item => item.has_voted = !!item.has_voted);
        return [results, count];
    }

    static async getOneContent(args: FindOneOptions, userID?: number): Promise<Content> {
        const alias = 'content';
        let qb = this.qb(alias)
            .where(args.where!)
            .loadRelationCountAndMap(`${alias}.votes_count`, `${alias}.votes`)
            .loadAllRelationIds({relations: ['author']});

        if (userID) {
            qb = qb.loadRelationCountAndMap(
                `${alias}.has_voted`,
                `${alias}.votes`,
                'vote',
                (subQb) => subQb.where({id: userID})
            );
        }

        // if (args.relations) {
        //     const relations = Array.isArray(args.relations) ? args.relations : Object.keys(args.relations);
        //     relations.forEach(rel => qb = qb.leftJoinAndSelect(`${alias}.${rel}`, rel));
        // }

        const result = await qb.getOne();
        if (result) result.has_voted = !!result.has_voted;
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
