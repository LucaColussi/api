import BaseController from './base';
import MediaEvent from "../entities/mediaEvent.entity";

export default class MediaEventController extends BaseController {
    static entity: any = MediaEvent;
}
