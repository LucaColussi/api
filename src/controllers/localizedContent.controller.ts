import {FindOneOptions} from "typeorm/find-options/FindOneOptions";
import ContentController from "./content.controller";

export default class LocalizedContentController extends ContentController {
    static override async remove(args: FindOneOptions) {
        return super.softRemove(args);
    }

    static override getQuery(alias: string, args: FindOneOptions, userID?: number) {
        return super.getQuery(alias, args, userID)
            .loadRelationCountAndMap(`${alias}.comments_count`, `${alias}.comments`);
    }
}
