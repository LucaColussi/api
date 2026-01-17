import PostController from "../controllers/post.controller";
import {Request, Router} from "express";
import {auth} from "../middlewares/auth.middleware";
import {UserAll, UserRole, UserUsers} from "../dtos/user.dto";
import Post from "../entities/post.entity";
import LocalizedContentRoute from "./localizedContent.route";

export default class PostRoute extends LocalizedContentRoute {
    static controller = PostController;
    static route = '/post';

    static override parseGetAll(req: Request) {
        const args = super.parseGetAll(req);
        if (req.query.user) args.where = {author: {id: parseInt(req.query.user as string)}};
        return args;
    }

    static override getOneCondition(req: Request) {
        const args = super.getOneCondition(req);
        if (req.user?.role === UserRole.admin) return args;
        else if (req.method !== 'GET') args.where.author = {id: req.user!.id};
        return args;
    }

    static override insertGuard(req: Request) {
        const data = Object.assign(new Post(), req.body);
        if (!data.description || !data.latitude || !data.longitude || !data.category) return null;
        data.author = req.user!.id;
        return data;
    }

    static setRoutes(router: Router) {
        /**
         * @openapi
         * /posts:
         *   get:
         *     summary: Get all posts
         *     tags: [Post]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - $ref: '#/components/parameters/skip'
         *       - $ref: '#/components/parameters/limit'
         *       - $ref: '#/components/parameters/sort'
         *       - $ref: '#/components/parameters/order'
         *       - name: user
         *         in: query
         *         schema:
         *           type: integer
         *         description: Select only post of the specified user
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
         *         description: List of posts
         *         content:
         *           application/json:
         *             schema:
         *               type: array
         *               items:
         *                 $ref: '#/components/schemas/Post'
         *   head:
         *     summary: Get post count
         *     tags: [Post]
         *     responses:
         *       200:
         *         description: Returns count in Total-Items header
         *         headers:
         *           Total-Items:
         *             schema:
         *               type: integer
         *             description: Total number of posts
         */
        router.route(`${this.route}s`).get(this.getAll.bind(this));
        /**
         * @openapi
         * /post/{id}:
         *   get:
         *     summary: Get a post by ID
         *     tags: [Post]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Post ID
         *     responses:
         *       200:
         *         description: Post data
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Post'
         *       404:
         *         description: Post not found
         */
        router.route(`${this.route}/:id`).get(this.getOne.bind(this));
        /**
         * @openapi
         * /post:
         *   post:
         *     summary: Create a new post
         *     tags: [Post]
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
         *               - latitude
         *               - longitude
         *               - category
         *             properties:
         *               description:
         *                 type: string
         *               latitude:
         *                 type: number
         *                 format: float
         *               longitude:
         *                 type: number
         *                 format: float
         *               category:
         *                 $ref: '#/components/schemas/PostCategoryType'
         *     responses:
         *       201:
         *         description: Post created successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Post'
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
         * /post/{id}/vote:
         *   post:
         *     summary: Add the vote to the post
         *     tags: [Post]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Post ID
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
         * /post/{id}:
         *   put:
         *     summary: Update a post
         *     tags: [Post]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Post ID
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/Post'
         *     responses:
         *       200:
         *         description: Post updated successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Post'
         *       400:
         *         description: Invalid input
         *       401:
         *         description: Unauthorized
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Post not found
         */
        router.route(`${this.route}/:id`).put(auth(UserUsers), this.update.bind(this));
        /**
         * @openapi
         * /post/{id}:
         *   delete:
         *     summary: Delete a post
         *     tags: [Post]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Post ID
         *     responses:
         *       200:
         *         description: Post deleted successfully
         *       401:
         *         description: Unauthorized
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       404:
         *         description: Post not found
         */
        router.route(`${this.route}/:id`).delete(auth(UserAll), this.remove.bind(this));
        /**
         * @openapi
         * /post/{id}/vote:
         *   delete:
         *     summary: Remove the vote from the post
         *     tags: [Post]
         *     security:
         *       - bearerAuth: []
         *     parameters:
         *       - in: path
         *         name: id
         *         schema:
         *           type: integer
         *         required: true
         *         description: Post ID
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
