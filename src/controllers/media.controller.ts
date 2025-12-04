import BaseController from './base';
import Media, {MediaEvent, MediaPost} from "../entities/media.entity";

export default class MediaController extends BaseController {
    static entity: any = Media;
}

export class MediaEventController extends BaseController {
    static entity: any = MediaEvent;
}

export class MediaPostController extends BaseController {
    static entity: any = MediaPost;
}