import BaseRoute from './base';
import CommentController from "../controllers/comment.controller";
import {Router} from "express";
import {auth} from "../middlewares/auth.middleware";
import {UserAll, UserUsers} from "../dtos/user.dto";

export default class CommentRoute extends BaseRoute {
    static controller = CommentController;
    static route = '/comment';

    static setRoutes(router: Router) {
        /**
         * @openapi
         * /comments:
         *   get:
         *     summary: Get all comments
         *     tags: [Comment]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - $ref: '#/components/parameters/skip'
         *       - $ref: '#/components/parameters/limit'
         *       - $ref: '#/components/parameters/sort'
         *       - $ref: '#/components/parameters/order'
         *     responses:
         *       200:
         *         description: List of comments
         *         content:
         *           application/json:
         *             schema:
         *               type: array
         *               items:
         *                 $ref: '#/components/schemas/Comment'
         *   head:
         *     summary: Get comment count
         *     tags: [Comment]
         *     responses:
         *       200:
         *         description: Returns count in Total-Items header
         *         headers:
         *           Total-Items:
         *             schema:
         *               type: integer
         *             description: Total number of comments
         */
        router.route(`${this.route}s`).get(this.getAll.bind(this));
        /**
         * @openapi
         * /comment/{id}:
         *   get:
         *     summary: Get a comment by ID
         *     tags: [Comment]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Comment ID
         *     responses:
         *       200:
         *         description: Comment data
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Comment'
         *       404:
         *         description: Comment not found
         */
        router.route(`${this.route}/:id`).get(this.getOne.bind(this));
        /**
         * @openapi
         * /comment:
         *   post:
         *     summary: Create a new comment
         *     tags: [Comment]
         *     security:
         *       - bearerAuth: []
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/Comment'
         *     responses:
         *       201:
         *         description: Comment created successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Comment'
         *       400:
         *         description: Invalid input
         *       401:
         *         description: Unauthorized
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         */
        router.route(this.route).post(auth(UserUsers), this.insert.bind(this));
        /**
         * @openapi
         * /comment/{id}:
         *   put:
         *     summary: Update a comment
         *     tags: [Comment]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Comment ID
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/Comment'
         *     responses:
         *       200:
         *         description: Comment updated successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Comment'
         *       400:
         *         description: Invalid input
         *       401:
         *         description: Unauthorized
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Comment not found
         */
        router.route(`${this.route}/:id`).put(auth(UserUsers), this.update.bind(this));
        /**
         * @openapi
         * /comment/{id}:
         *   delete:
         *     summary: Delete a comment
         *     tags: [Comment]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Comment ID
         *     responses:
         *       200:
         *         description: Comment deleted successfully
         *       401:
         *         description: Unauthorized
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Comment not found
         */
        router.route(`${this.route}/:id`).delete(auth(UserAll), this.remove.bind(this));
    }
}