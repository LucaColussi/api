import BaseController from './base';
import Media from "../entities/media.entity";

export default class MediaController extends BaseController {
    static entity: any = Media;
}
