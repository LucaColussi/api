import Post from '../entities/post.entity'
import BaseController from './base';

export default class PostController extends BaseController {
    static entity: any = Post;
}
