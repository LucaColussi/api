import BaseController from './base';
import MediaPost from "../entities/mediaPost.entity";

export default class MediaPostController extends BaseController {
    static entity: any = MediaPost;
}
