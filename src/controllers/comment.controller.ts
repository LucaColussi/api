import Comment from '../entities/comment.entity'
import BaseController from './base';
import {FindOneOptions} from "typeorm/find-options/FindOneOptions";

export default class CommentController extends BaseController {
    static entity: any = Comment;

    static override async remove(args: FindOneOptions) {
        return super.softRemove(args);
    }
}
