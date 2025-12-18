import Comment from '../entities/comment.entity'
import ContentController from "./content.controller";

export default class CommentController extends ContentController {
    static entity: any = Comment;
}
