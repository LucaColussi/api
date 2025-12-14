import Post from '../entities/post.entity'
import BaseController from './base';
import {FindOneOptions} from "typeorm/find-options/FindOneOptions";

export default class PostController extends BaseController {
    static entity: any = Post;

    static override async remove(args: FindOneOptions) {
        return super.softRemove(args);
    }
}
