import {Request, Response, Router} from "express";
import {HttpStatusCode} from "../utils/httpStatusCode";
import {getUser} from "../utils/user.util";
import {signUser} from "../utils/jwt.util";
import UserClass, {Partner, User} from "../entities/user.entity";
import UserController from "../controllers/user.controller";
import PartnerController from "../controllers/partner.controller";
import UserClassController from "../controllers/userClass.controller";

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

    static async registerPartner(req: Request, res: Response) {
        const userObj = Object.assign(new Partner(), req.body);
        if (!userObj.username || !userObj.email || !userObj.password)
            return res.status(HttpStatusCode.BadRequest).json({error: 'missing data'});

        const user = await getUser(userObj.email);
        if (user) return res.status(HttpStatusCode.Conflict).json({error: 'email already in use'});

        return PartnerController.insert(userObj)
            .then(() => {
                return this.login(req, res);
            })
            .catch((err: Error) => {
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
         *             $ref: '#/components/schemas/User'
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
         *             $ref: '#/components/schemas/Partner'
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
    }
}