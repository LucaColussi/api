import ContentRoute from './content.route';
import CommentController from "../controllers/comment.controller";
import {Router, Request} from "express";
import {auth} from "../middlewares/auth.middleware";
import {UserAll, UserRole, UserUsers} from "../dtos/user.dto";
import Comment from "../entities/comment.entity";

export default class CommentRoute extends ContentRoute {
    static controller = CommentController;
    static route = '/comment';

    static override parseGetAll(req: Request) {
        const args = super.parseGetAll(req);
        if (req.params.id) args.where = {content: {id: parseInt(req.params.id)}};
        else {
            (args.relations as any)['content'] = ['id'];
            if (req.query.user) args.where = {author: {id: parseInt(req.query.user as string)}};
        }
        return args;
    }

    static override getOneCondition(req: Request) {
        const args = super.getOneCondition(req);
        if (req.user?.role === UserRole.admin) return args;
        if (req.method !== 'GET') args.where.author = {id: req.user!.id};
        else (args.relations as any)['content'] = ['id'];
        return args;
    }

    static override insertGuard(req: Request) {
        const data = Object.assign(new Comment(), req.body);
        if (!data.description || !data.content) return null;
        data.author = req.user!.id;
        return data;
    }

    static setRoutes(router: Router) {
        /**
         * @openapi
         * /comments/{content}:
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
         *       - in: path
         *         name: content
         *         schema:
         *           type: integer
         *         description: id of the content
         *         required: true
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
        router.route(`${this.route}s/:id`).get(this.getAll.bind(this));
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
         *       - in: query
         *         name: user
         *         schema:
         *           type: integer
         *         description: id of the user
         *         required: true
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
         *             type: object
         *             required:
         *               - description
         *               - content
         *             properties:
         *               description:
         *                 type: string
         *               content:
         *                 type: integer
         *                 description: The ID of the content being commented on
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
        /**
         * @openapi
         * /comment/{id}/vote:
         *   post:
         *     summary: Add the vote to the comment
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
         * /comment/{id}/vote:
         *   delete:
         *     summary: Remove the vote from the comment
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
         *         description: Vote removed successfully
         *       401:
         *         description: Unauthorized
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Not found
         */
        router.route(`${this.route}/:id/vote`).delete(auth(UserUsers), this.setVote.bind(this));
    }
}