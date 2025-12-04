import Comment, {CommentEvent, CommentPost} from '../entities/comment.entity'
import BaseController from './base';

export default class CommentController extends BaseController {
    static entity: any = Comment;
}

export class CommentEventController extends BaseController {
    static entity: any = CommentEvent;
}

export class CommentPostController extends BaseController {
    static entity: any = CommentPost;
}
