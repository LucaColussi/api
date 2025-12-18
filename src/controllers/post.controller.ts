import Post from '../entities/post.entity'
import ContentController from "./content.controller";

export default class PostController extends ContentController {
    static entity: any = Post;
}
