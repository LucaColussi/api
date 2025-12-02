import {Request, Response, Router} from "express";
import {HttpStatusCode} from "../utils/httpStatusCode";
import {getUser} from "../utils/user.util";
import {signAirline, signUser} from "../utils/jwt.util";
import Passenger from "../entities/passenger.entity";
import PassengerController from "../controllers/passenger.controller";
import AirlineController from "../controllers/airline.controller";
import Airline from "../entities/airline.entity";
import {auth} from "../middlewares/auth.middleware";
import {UserRole} from "../dtos/user.dto";

export default class AuthRoute {
    static async login(req: Request, res: Response) {
        if (!req.body) return res.status(HttpStatusCode.BadRequest).json({error: 'missing body'});
        if (!req.body['email'] || !req.body['password'])
            return res.status(HttpStatusCode.BadRequest).json({error: 'missing data'});

        const email = (req.body['email'] as string).toLowerCase();
        const {user, role} = await getUser(email);

        if (!user) return res.status(HttpStatusCode.Unauthorized).json({error: 'no user found'});

        const result = await user.checkPassword(req.body['password'] as string);
        if (!result) return res.status(HttpStatusCode.Unauthorized).json({error: 'invalid password'});

        const token = signUser({id: user.id, email: user.email, role: role!});
        return res.status(HttpStatusCode.OK).json({token});
    }

    static async register(req: Request, res: Response) {
        const passenger = Object.assign(new Passenger(), req.body);
        if (!passenger.email || !passenger.password || !passenger.tin ||
            !passenger.name || !passenger.surname)
            return res.status(HttpStatusCode.BadRequest).json({error: 'missing data'});

        const {user} = await getUser(passenger.email);
        if (user) return res.status(HttpStatusCode.Conflict).json({error: 'email already in use'});

        return PassengerController.insert(passenger)
            .then(() => {
                return this.login(req, res);
            })
            .catch((err: Error) => {
                return res.status(HttpStatusCode.BadRequest).json({error: err.message});
            });
    }

    static async checkAirline(email: string, icao: string): Promise<{status: HttpStatusCode, message: {error?: string}}> {
        const {user} = await getUser(email);
        if (user) return {status: HttpStatusCode.Conflict, message: {error: 'email already in use'}};

        const checkAirline = await (AirlineController.getOne({where: {icao}}));
        if (checkAirline) return {status: HttpStatusCode.Conflict, message: {error: 'icao already in use'}};

        return {status: HttpStatusCode.OK, message: {}};
    }

    static async approveAirline(req: Request, res: Response) {
        const airline = Object.assign(new Airline(), req.body);
        if (!airline.email || !airline.icao)
            return res.status(HttpStatusCode.BadRequest).json({error: 'missing data'});

        const {status, message} = await this.checkAirline(airline.email, airline.icao);
        if (status !== HttpStatusCode.OK) return res.status(status as number).json(message);

        const token = signAirline({email: airline.email, icao: airline.icao});
        return res.status(HttpStatusCode.OK).json({token});
    }

    static async airlineRegister(req: Request, res: Response) {
        if (!req.user) return res.status(HttpStatusCode.BadRequest).json({error: 'missing or invalid token'});
        req.body['email'] = req.user.email;
        req.body['icao'] = (req.user as any).icao;
        const airline = Object.assign(new Airline(), req.body);
        if (!airline.name || !airline.password)
            return res.status(HttpStatusCode.BadRequest).json({error: 'missing data'});

        const {status, message} = await this.checkAirline(airline.email, airline.icao);
        if (status !== HttpStatusCode.OK) return res.status(status as number).json(message);

        return AirlineController.insert(airline).then(() => {
            return this.login(req, res);
        }).catch(err => {
            return res.status(HttpStatusCode.BadRequest).json({error: 'error creating airline'});
        });
    }

    static setRoutes(router: Router) {
        /**
         * @openapi
         * /login:
         *   post:
         *     summary: Login as passenger, airline, or admin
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
         *     summary: Register a new passenger
         *     tags: [Auth]
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/Passenger'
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
         * /register/airline:
         *   post:
         *     summary: Register a new airline
         *     tags: [Auth]
         *     security:
         *       - bearerAuth: []
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/Airline'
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
         *         description: Email or ICAO already in use
         */
        router.route('/register/airline').post(this.airlineRegister.bind(this));
        /**
         * @openapi
         * /airline:
         *   post:
         *     summary: Approve airline registration
         *     tags: [Auth]
         *     security:
         *       - bearerAuth: []
         *     requestBody:
         *       required: true
         *       content:
         *         application/json:
         *           schema:
         *             $ref: '#/components/schemas/Airline'
         *     responses:
         *       200:
         *         description: Approval successful, returns JWT token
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
         *         description: Email or ICAO already in use
         */
        router.route('/airline').post(auth([UserRole.admin]), this.approveAirline.bind(this));
    }
}