import EventController from "../controllers/event.controller";
import {Request, Response, Router} from "express";
import {auth} from "../middlewares/auth.middleware";
import {UserRole, UserSpecial, UserUsers} from "../dtos/user.dto";
import Event from "../entities/event.entity";
import { HttpStatusCode } from '../utils/httpStatusCode';
import LocalizedContentRoute from "./localizedContent.route";
import {merge} from "../utils/objectMerge.util";
import {IsNull} from 'typeorm';
import { generateTicket, validateTicket } from "../utils/jwt.util";
import MediaController from "../controllers/media.controller";

export default class EventRoute extends LocalizedContentRoute {
    static controller = EventController;
    static route = '/event';

    static override parseGetAll(req: Request) {
        const args = super.parseGetAll(req);
        args.where = {};
        if (req.query.user) args.participantId = parseInt(req.query.user as string);
        else if (req.query.partner) args.where = {author: {id: parseInt(req.query.partner as string)}};
        merge(args.where, {author: {deleted_at: IsNull()}});
        return args;
    }

    static override getOneCondition(req: Request) {
        const args = super.getOneCondition(req);
        if (req.user?.role === UserRole.admin) return args;
        if (req.method !== 'GET') args.where.author = {id: req.user!.id};
        else args.relations.participants = ['id', 'role', 'username'];
        return args;
    }

    static override insertGuard(req: Request) {
        const data = Object.assign(new Event(), req.body);
        if (!data.max_participants || !data.title || !data.start_date || !data.end_date
            || !data.event_type || !data.latitude || !data.longitude || !data.description) return null;
        data.author = req.user!.id;
        return data;
    }

    static override async getOne(req: Request, res: Response) {
        try {
            const data = await this.controller.getOneContent(this.getOneCondition(req), req.user?.id) as Event;
            if (!data) return res.sendStatus(HttpStatusCode.NotFound);
            data.media = await MediaController.getMedia(data.id);
            if (data.is_participating) Object.assign(data, {ticket: generateTicket({user: req.user!.id, event: parseInt(req.params.id)})});
            return res.status(HttpStatusCode.OK).json(data);
        } catch (err) {
            return res.status(HttpStatusCode.BadRequest).json({error: (err as Error).message});
        }
    }

    static async setParticipation(req: Request, res: Response) {
        try {
            if (req.method === 'POST') {
                const result = await this.controller.insertParticipation(parseInt(req.params.id), req.user!.id);
                if (result === false) return res.status(HttpStatusCode.BadRequest).json({error: 'cannot participate to this event'});
                return res.status(HttpStatusCode.OK).json({ticket: generateTicket({user: req.user!.id, event: parseInt(req.params.id)})});
            } else if (req.method === 'DELETE') {
                const result = await this.controller.removeParticipation(parseInt(req.params.id), req.user!.id);
                if (result === false) return res.status(HttpStatusCode.BadRequest).json({error: 'cannot remove participation to this event'});
                return res.sendStatus(HttpStatusCode.OK);
            }
        } catch (error) {
            return res.sendStatus(HttpStatusCode.NotFound);
        }
    }

    static async checkTicket(req: Request, res: Response) {
        try {
            const event = parseInt(req.params.id);
            const payload = validateTicket(req.body.ticket);
            if (payload.event !== event) return res.status(HttpStatusCode.BadRequest).json({error: 'invalid ticket for this event'});
            const eventData = await this.controller.getOneContent({where: {id: event}}, payload.user) as Event;
            if (!eventData.is_participating) return res.status(HttpStatusCode.BadRequest).json({error: 'user is not participating to this event'});
            return res.send(HttpStatusCode.OK).json({id: payload.user});
        } catch (error) {
            return res.sendStatus(HttpStatusCode.InternalServerError);
        }
    }

    static setRoutes(router: Router) {
        /**
         * @openapi
         * /events:
         *   get:
         *     summary: Get all events
         *     tags: [Event]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - $ref: '#/components/parameters/skip'
         *       - $ref: '#/components/parameters/limit'
         *       - $ref: '#/components/parameters/sort'
         *       - $ref: '#/components/parameters/order'
         *       - name: partner
         *         in: query
         *         schema:
         *           type: integer
         *         description: Select only events of the specified partner
         *       - name: user
         *         in: query
         *         schema:
         *           type: integer
         *         description: Select the events in which the user participates
         *       - name: latitude
         *         in: query
         *         schema:
         *           type: number
         *           format: float
         *           description: Latitude for distance-based sorting
         *       - name: longitude
         *         in: query
         *         schema:
         *           type: number
         *           format: float
         *           description: Longitude for distance-based sorting

         *     responses:
         *       200:
         *         description: List of events
         *         content:
         *           application/json:
         *             schema:
         *               type: array
         *               items:
         *                 $ref: '#/components/schemas/Event'
         *   head:
         *     summary: Get event count
         *     tags: [Event]
         *     responses:
         *       200:
         *         description: Returns count in Total-Items header
         *         headers:
         *           Total-Items:
         *             schema:
         *               type: integer
         *             description: Total number of events
         */
        router.route(`${this.route}s`).get(this.getAll.bind(this));
        /**
         * @openapi
         * /event/{id}:
         *   get:
         *     summary: Get an event by ID
         *     tags: [Event]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Event ID
         *     responses:
         *       200:
         *         description: Event data
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Event'
         *       404:
         *         description: Event not found
         */
        router.route(`${this.route}/:id`).get(this.getOne.bind(this));
        /**
         * @openapi
         * /event:
         *   post:
         *     summary: Create a new event
         *     tags: [Event]
         *     security:
         *       - bearerAuth: []
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             type: object
         *             required:
         *               - title
         *               - description
         *               - latitude
         *               - longitude
         *               - max_participants
         *               - event_type
         *               - start_date
         *               - end_date
         *             properties:
         *               title:
         *                 type: string
         *               description:
         *                 type: string
         *               latitude:
         *                 type: number
         *                 format: float
         *               longitude:
         *                 type: number
         *                 format: float
         *               max_participants:
         *                 type: integer
         *               event_type:
         *                 $ref: '#/components/schemas/EventCategoryType'
         *               start_date:
         *                 type: string
         *                 format: date
         *               end_date:
         *                 type: string
         *                 format: date
         *     responses:
         *       201:
         *         description: Event created successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Event'
         *       400:
         *         description: Invalid input
         *       401:
         *         description: Unauthorized (requires partner role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         */
        router.route(this.route).post(auth([UserRole.partner]), this.insert.bind(this));
        /**
         * @openapi
         * /event/{id}:
         *   put:
         *     summary: Update an event
         *     tags: [Event]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Event ID
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/Event'
         *     responses:
         *       200:
         *         description: Event updated successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Event'
         *       400:
         *         description: Invalid input
         *       401:
         *         description: Unauthorized (requires partner role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Event not found
         */
        router.route(`${this.route}/:id`).put(auth([UserRole.partner]), this.update.bind(this));
        /**
         * @openapi
         * /event/{id}:
         *   delete:
         *     summary: Delete an event
         *     tags: [Event]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Event ID
         *     responses:
         *       200:
         *         description: Event deleted successfully
         *       401:
         *         description: Unauthorized (requires partner or admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Event not found
         */
        router.route(`${this.route}/:id`).delete(auth(UserSpecial), this.remove.bind(this));
        /**
         * @openapi
         * /event/{id}/vote:
         *   post:
         *     summary: Add the vote to the event
         *     tags: [Event]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Event ID
         *     responses:
         *       200:
         *         description: Vote added successfully
         *       401:
         *         description: Unauthorized
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Not found
         */
        router.route(`${this.route}/:id/vote`).post(auth(UserUsers), this.setVote.bind(this));
        /**
         * @openapi
         * /event/{id}/vote:
         *   delete:
         *     summary: Remove the vote from the event
         *     tags: [Event]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Event ID
         *     responses:
         *       200:
         *         description: Vote removed successfully
         *         content:
         *           application/json:
         *             schema:
         *               type: object
         *               properties:
         *                 ticket:
         *                   type: string
         *                   description: JWT ticket string
         *       401:
         *         description: Unauthorized
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Not found
         */
        router.route(`${this.route}/:id/vote`).delete(auth(UserUsers), this.setVote.bind(this));
        /**
         * @openapi
         * /event/{id}/participation:
         *   post:
         *     summary: Register participation for the event
         *     tags: [Event]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Event ID
         *     responses:
         *       200:
         *         description: Participation registered successfully
         *       401:
         *         description: Unauthorized
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Not found
         */
        router.route(`${this.route}/:id/participation`).post(auth(UserUsers), this.setParticipation.bind(this));
        /**
         * @openapi
         * /event/{id}/participation:
         *   delete:
         *     summary: Cancel participation for the event
         *     tags: [Event]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Event ID
         *     responses:
         *       200:
         *         description: Participation cancelled successfully
         *       401:
         *         description: Unauthorized
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Not found
         */
        router.route(`${this.route}/:id/participation`).delete(auth(UserUsers), this.setParticipation.bind(this));
        /**
         * @openapi
         * /event/{id}/check:
         *   post:
         *     summary: check the ticket for the event
         *     tags: [Event]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Event ID
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             type: object
         *             required:
         *              - ticket
         *             properties:
         *               ticket:
         *                 type: string
         *                 description: JWT ticket string
         *       description: Check the ticket for the event
         *     responses:
         *       200:
         *         description: Valid ticket
         *       400:
         *         description: Invalid ticket
         */
        router.route(`${this.route}/:id/check`).post(this.checkTicket.bind(this));
    }
}