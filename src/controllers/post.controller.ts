import Post from '../entities/post.entity'
import LocalizedContentController from "./localizedContent.controller";

export default class PostController extends LocalizedContentController {
    static entity: any = Post;
}
