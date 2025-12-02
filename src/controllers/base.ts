import {AppDataSource} from '../config/db';
import {BaseEntity, DeepPartial, EntitySchema} from "typeorm";
import {FindManyOptions} from "typeorm/find-options/FindManyOptions";
import {FindOneOptions} from "typeorm/find-options/FindOneOptions";
import {data} from "../dtos/data.dto";

export default class BaseController {
    static entity: EntitySchema & { editable: () => string[] };
    static pk: string = 'id';

    static qb(alias = this.entity.constructor.name) {
        return AppDataSource.getRepository(this.entity).createQueryBuilder(alias);
    }

    static async getAll(args: FindManyOptions = {}) {
        return AppDataSource.manager.findAndCount(this.entity, args);
    }

    static async getCount(args: FindManyOptions = {}) {
        return AppDataSource.manager.count(this.entity, args);
    }

    static async insert(obj: data | data[]) {
        const new_entity: any = AppDataSource.manager.create(this.entity, obj as DeepPartial<BaseEntity>);
        return AppDataSource.manager.save(this.entity, new_entity);
    }

    static async getOne(args: FindOneOptions) {
        return AppDataSource.manager.findOne(this.entity, args);
    }

    static async update(args: FindOneOptions, obj: data) {
        const entity = await this.getOne(args);
        if (!entity) return null;
        for (const key in obj) entity[key] = obj[key];
        return AppDataSource.manager.save(this.entity, entity);
    }

    static async remove(args: FindOneOptions) {
        const id: number | string = await this.getId(args);
        if (!id) return null;
        return await AppDataSource.manager.delete(this.entity, id) ? id : null;
    }

    static async softRemove(args: FindOneOptions) {
        const id = await this.getId(args);
        if (!id) return null;
        return await AppDataSource.manager.softDelete(this.entity, id) ? id : null;
    }

    private static async getId(args: FindOneOptions) {
        let id;
        args.where = args.where as data;
        if (Object.keys(args.where).length === 1) id = args.where[this.pk];
        if (!id) {
            const entity = await this.getOne(args);
            if (!entity) return null;
            id = entity[this.pk];
        }
        return id;
    }
}
