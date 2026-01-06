import {FindOneOptions} from "typeorm/find-options/FindOneOptions";
import ContentController from "./content.controller";
import LocalizedContent from "../entities/localizedContent.entity";

export default class LocalizedContentController extends ContentController {
    static override async remove(args: FindOneOptions) {
        return super.softRemove(args);
    }

    static override getQuery(alias: string, args: FindOneOptions, userID?: number) {
        return super.getQuery(alias, args, userID)
            .loadRelationCountAndMap(`${alias}.comments_count`, `${alias}.comments`);
    }

    static override async getAllContent(args: any, userID?: number): Promise<[LocalizedContent[], number]> {
        const alias = 'localized_content';
        let qb = this.getQuery(alias, args, userID);

        const sortByDistance = args.order && 'distance' in args.order;
        
        if (sortByDistance && args.latitude !== undefined && args.longitude !== undefined) {
            // Haversine formula for distance calculation in SQL
            const distanceFormula = `
                (6371 * acos(
                    cos(radians(${args.latitude})) * cos(radians(${alias}.latitude)) *
                    cos(radians(${alias}.longitude) - radians(${args.longitude})) +
                    sin(radians(${args.latitude})) * sin(radians(${alias}.latitude))
                ))
            `;
            qb = qb.addSelect(distanceFormula, 'distance');
            qb = qb.orderBy('distance', args.order!['distance'] as 'ASC' | 'DESC');
        } else if (args.order) {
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
}
