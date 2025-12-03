import BaseRoute from './base';
import PartnerController from "../controllers/partner.controller";

export default class PartnerRoute extends BaseRoute {
    static controller = PartnerController;
    static route = '/partner';
}