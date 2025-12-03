import Comment from '../entities/comment.entity'
import BaseController from './base';

export default class CommentController extends BaseController {
    static entity: any = Comment;
}
