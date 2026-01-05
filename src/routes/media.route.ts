import BaseRoute from './base';
import MediaController from "../controllers/media.controller";
import fileUpload from 'express-fileupload';
import {Request, Response, Router} from "express";
import {auth} from "../middlewares/auth.middleware";
import {UserAll, UserUsers} from "../dtos/user.dto";
import {HttpStatusCode} from "../utils/httpStatusCode";
import Media from "../entities/media.entity";
import path from "path";
import fs from "fs/promises";
import ContentController from "../controllers/content.controller";

export default class MediaRoute extends BaseRoute {
    static controller = MediaController;
    static route = '/media';

    static override async insertGuard(req: Request) {
        console.log('req.files');
        if (!req.files || (!req.files.file && !req.files.image && !req.files.video)) return null;
        const data = Object.assign(new Media(), req.body);
        console.log('data.content');
        if (!data.content) return null;
        const content = await ContentController.getOne({where: {id: data.content}, loadRelationIds: true});
        console.log('content');
        if (!content) return null;
        console.log('content.author');
        console.log(content.author);
        if (content.author !== req.user!.id) return null;
        console.log('success');
        return data;
    }

    static override async getAll(req: Request, res: Response) {
        try {
            const data = await this.controller.getMedia(parseInt(req.params.content));
            res.header('Total-Items', (data.length).toString());
            return res.status(HttpStatusCode.OK).json(data);
        } catch (err) {
            return res.status(HttpStatusCode.BadRequest).json({error: (err as Error).message});
        }
    }

    static override async getOne(req: Request, res: Response) {
        try {
            const media = await this.controller.getOne(this.getOneCondition(req));
            if (!media) return res.sendStatus(HttpStatusCode.NotFound);

            const acceptHeader = req.headers.accept || '';
            if (acceptHeader.includes('application/json')) {
                return res.status(HttpStatusCode.OK).json(media);
            }

            const filePath = path.join(MediaController.UPLOAD_DIR, media.id);

            try {
                await fs.access(filePath);
            } catch {
                return res.sendStatus(HttpStatusCode.NotFound);
            }

            const ext = path.extname(filePath).toLowerCase();
            const mimeTypes: Record<string, string> = {
                '.jpg': 'image/jpeg',
                '.jpeg': 'image/jpeg',
                '.png': 'image/png',
                '.gif': 'image/gif',
                '.webp': 'image/webp',
                '.mp4': 'video/mp4',
                '.webm': 'video/webm',
                '.avi': 'video/x-msvideo',
                '.mkv': 'video/x-matroska'
            };

            const contentType = mimeTypes[ext] || 'application/octet-stream';
            res.setHeader('Content-Type', contentType);

            const fileBuffer = await fs.readFile(filePath);
            return res.send(fileBuffer);
        } catch (err) {
            return res.status(HttpStatusCode.BadRequest).json({error: (err as Error).message});
        }
    }

    static override async insert(req: Request, res: Response) {
        try {
            const data = await this.insertGuard(req);
            if (!data) return res.status(HttpStatusCode.BadRequest).json({error: 'bad values'});

            const uploadedFile = (req.files?.file || req.files?.image || req.files?.video) as fileUpload.UploadedFile;
            console.log('isImage or isVideo');
            if (!MediaController.isImage(uploadedFile) && !MediaController.isVideo(uploadedFile)) {
                return res.status(HttpStatusCode.BadRequest).json({error: 'Unsupported file type'});
            }

            console.log('insertMedia');
            const result: Media = await this.controller.insert({
                type: uploadedFile.mimetype,
                content: {id: data.content.id}
            });
            if (!result) return res.sendStatus(HttpStatusCode.InternalServerError);

            console.log('saveMedia');
            await MediaController.saveMedia(uploadedFile, result.id);
            console.log('done');
            return res.status(HttpStatusCode.Created).json(result);
        } catch (err) {
            return res.status(HttpStatusCode.BadRequest).json({error: (err as Error).message});
        }
    }

    static setRoutes(router: Router) {
        /**
         * @openapi
         * /medias/{content}:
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
         *       - in: path
         *         name: content
         *         schema:
         *           type: string
         *         required: true
         *         description: Get all medias of a given content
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
        router.route(`${this.route}s/:content`).get(auth(UserAll), this.getAll.bind(this));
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
         *         multipart/form-data:
         *           schema:
         *             type: object
         *             properties:
         *               file:
         *                 type: string
         *                 format: binary
         *                 description: The media file to upload
         *     responses:
         *       201:
         *         description: Media uploaded successfully
         *         content:
         *           application/json:
         *             schema:
         *               $ref: '#/components/schemas/Media'
         *       400:
         *         description: Invalid input or missing content ID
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
