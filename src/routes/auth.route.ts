import {Request, Response, Router} from "express";
import {HttpStatusCode} from "../utils/httpStatusCode";
import {getUser} from "../utils/user.util";
import {signPartner, signUser} from "../utils/jwt.util";
import UserClass, {Partner, User} from "../entities/user.entity";
import UserController from "../controllers/user.controller";
import PartnerController from "../controllers/partner.controller";
import UserClassController from "../controllers/userClass.controller";
import {UserRole} from "../dtos/user.dto";
import {auth} from "../middlewares/auth.middleware";

export default class AuthRoute {
    static async login(req: Request, res: Response) {
        if (!req.body) return res.status(HttpStatusCode.BadRequest).json({error: 'missing body'});
        if (!req.body['email'] || !req.body['password'])
            return res.status(HttpStatusCode.BadRequest).json({error: 'missing data'});

        const email = (req.body['email'] as string).toLowerCase();
        const user = await getUser(email);

        if (!user) return res.status(HttpStatusCode.Unauthorized).json({error: 'no user found'});

        const result: boolean = await user.checkPassword(req.body['password'] as string);
        if (!result) return res.status(HttpStatusCode.Unauthorized).json({error: 'invalid password'});

        const userData: UserClass = await UserClassController.getOne({where: {email: user.email, id: user.id}});

        const token = signUser(JSON.parse(JSON.stringify(userData)));
        return res.status(HttpStatusCode.OK).json({token});
    }

    static async register(req: Request, res: Response) {
        const userObj = Object.assign(new User(), req.body);
        if (!userObj.username || !userObj.email || !userObj.password)
            return res.status(HttpStatusCode.BadRequest).json({error: 'missing data'});

        const user = await getUser(userObj.email);
        if (user) return res.status(HttpStatusCode.Conflict).json({error: 'email already in use'});

        return UserController.insert(userObj)
            .then(() => {
                return this.login(req, res);
            })
            .catch((err: Error) => {
                return res.status(HttpStatusCode.BadRequest).json({error: err.message});
            });
    }

    static async checkPartner(email: string, username: string): Promise<{status: HttpStatusCode, message: {error?: string}}> {
        const checkPartner = await (PartnerController.getOne({where: [{email}, {username}]}));
        if (checkPartner) return {status: HttpStatusCode.Conflict, message: {error: 'username or email already in use'}};
        return {status: HttpStatusCode.OK, message: {}};
    }

    static async approvePartner(req: Request, res: Response) {
        const partner = Object.assign(new Partner(), req.body);
        if (!partner.email || !partner.username)
            return res.status(HttpStatusCode.BadRequest).json({error: 'missing data'});

        const {status, message} = await this.checkPartner(partner.email, partner.username);
        if (status !== HttpStatusCode.OK) return res.status(status as number).json(message);

        const token = signPartner({email: partner.email, username: partner.username});
        return res.status(HttpStatusCode.OK).json({token});
    }

    static async registerPartner(req: Request, res: Response) {
        if (!req.user) return res.status(HttpStatusCode.BadRequest).json({error: 'missing or invalid token'});
        req.body['email'] = req.user.email;
        req.body['username'] = req.user.username;
        const partner = Object.assign(new Partner(), req.body);
        if (!partner.password) return res.status(HttpStatusCode.BadRequest).json({error: 'missing data'});

        const {status, message} = await this.checkPartner(partner.email, partner.username);
        if (status !== HttpStatusCode.OK) return res.status(status as number).json(message);

        return PartnerController.insert(partner).then(() => {
            return this.login(req, res);
        }).catch((err: Error) => {
            return res.status(HttpStatusCode.BadRequest).json({error: err.message});
        });
    }

    static setRoutes(router: Router) {
        /**
         * @openapi
         * /login:
         *   post:
         *     summary: Login as user, partner or admin
         *     tags: [Auth]
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             type: object
         *             properties:
         *               email:
         *                 type: string
         *                 format: email
         *               password:
         *                 type: string
         *                 format: password
         *     responses:
         *       200:
         *         description: Login successful, returns JWT token
         *         content:
         *           application/json:
         *             schema:
         *               type: object
         *               properties:
         *                 token:
         *                   type: string
         *       400:
         *         description: Missing data
         *       401:
         *         description: Invalid credentials
         */
        router.route('/login').post(this.login.bind(this));
        /**
         * @openapi
         * /register:
         *   post:
         *     summary: Register a new user
         *     tags: [Auth]
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             type: object
         *             required:
         *               - username
         *               - email
         *               - password
         *             properties:
         *               username:
         *                 type: string
         *               email:
         *                 type: string
         *                 format: email
         *               password:
         *                 type: string
         *                 format: password
         *     responses:
         *       200:
         *         description: Registration successful, returns JWT token
         *         content:
         *           application/json:
         *             schema:
         *               type: object
         *               properties:
         *                 token:
         *                   type: string
         *       400:
         *         description: Missing or invalid data
         *       409:
         *         description: Email already in use
         */
        router.route('/register').post(this.register.bind(this));
        /**
         * @openapi
         * /partner/register:
         *   post:
         *     summary: Register a new partner
         *     tags: [Auth]
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             type: object
         *             properties:
         *               password:
         *                 type: string
         *                 format: password
         *     responses:
         *       200:
         *         description: Registration successful, returns JWT token
         *         content:
         *           application/json:
         *             schema:
         *               type: object
         *               properties:
         *                 token:
         *                   type: string
         *       400:
         *         description: Missing or invalid data
         *       409:
         *         description: Email already in use
         */
        router.route('/partner/register').post(this.registerPartner.bind(this));
        /**
         * @openapi
         * /partner/create:
         *   post:
         *     summary: Create a new partner
         *     tags: [Auth]
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             type: object
         *             properties:
         *               email:
         *                 type: string
         *                 format: email
         *               username:
         *                 type: string
         *     responses:
         *       200:
         *         description: Registration successful, returns JWT token
         *         content:
         *           application/json:
         *             schema:
         *               type: object
         *               properties:
         *                 token:
         *                   type: string
         *       400:
         *         description: Missing or invalid data
         *       401:
         *         description: Unauthorized (requires admin role)
         *       403:
         *         $ref: '#/components/responses/Forbidden'
         *       409:
         *         description: Email or username already in use
         */
        router.route('/partner/create').post(auth([UserRole.admin]), this.approvePartner.bind(this));
    }
}