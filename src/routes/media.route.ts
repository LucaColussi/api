import BaseRoute from './base';
import MediaController from "../controllers/media.controller";
import {Router} from "express";
import {auth} from "../middlewares/auth.middleware";
import {UserAll, UserUsers} from "../dtos/user.dto";

export default class MediaRoute extends BaseRoute {
    static controller = MediaController;
    static route = '/media';

    // TODO: save file on server, {ID}.jpg
    // TODO: convert formats to jpg
    // TODO: send jpg

    static setRoutes(router: Router) {
        /**
         * @openapi
         * /medias:
         *   get:
         *     summary: Get all media
         *     tags: [Media]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - $ref: '#/components/parameters/skip'
         *       - $ref: '#/components/parameters/limit'
         *       - $ref: '#/components/parameters/sort'
         *       - $ref: '#/components/parameters/order'
         *     responses:
         *       200:
         *         description: List of media
         *         content:
         *           application/json:
         *             schema:
         *               type: array
         *               items:
         *                 $ref: '#/components/schemas/Media'
         *   head:
         *     summary: Get media count
         *     tags: [Media]
         *     responses:
         *       200:
         *         description: Returns count in Total-Items header
         *         headers:
         *           Total-Items:
         *             schema:
         *               type: integer
         *             description: Total number of media
         */
        router.route(`${this.route}s`).get(auth(UserAll), this.getAll.bind(this));
        /**
         * @openapi
         * /media/{id}:
         *   get:
         *     summary: Get a media by ID
         *     tags: [Media]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Media ID
         *     responses:
         *       200:
         *         description: Media data
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Media'
         *       404:
         *         description: Media not found
         */
        router.route(`${this.route}/:id`).get(this.getOne.bind(this));
        /**
         * @openapi
         * /media:
         *   post:
         *     summary: Upload a new media
         *     tags: [Media]
         *     security:
         *       - bearerAuth: []
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/Media'
         *     responses:
         *       201:
         *         description: Media uploaded successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Media'
         *       400:
         *         description: Invalid input
         *       401:
         *         description: Unauthorized
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         */
        router.route(this.route).post(auth(UserUsers), this.insert.bind(this));
        // router.route(`${this.route}/:id`).put(auth(UserUsers), this.update.bind(this));
        /**
         * @openapi
         * /media/{id}:
         *   delete:
         *     summary: Delete a media
         *     tags: [Media]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Media ID
         *     responses:
         *       200:
         *         description: Media deleted successfully
         *       401:
         *         description: Unauthorized
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Media not found
         */
        router.route(`${this.route}/:id`).delete(auth(UserAll), this.remove.bind(this));
    }
}
