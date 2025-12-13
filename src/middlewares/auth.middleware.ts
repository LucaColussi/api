import {NextFunction, Request, Response} from 'express';
import {UserData, UserRole} from "../dtos/user.dto";
import {HttpStatusCode} from "../utils/httpStatusCode";
import {verifyUser} from '../utils/jwt.util';

declare global {
    namespace Express {
        interface Request {
            user?: UserData;
        }
    }
}

export const tryAuth = (req: Request, res: Response, next: NextFunction): any => {
    try {
        const token = req.header('Authorization')?.split(' ')[1];
        if (token) req.user = verifyUser(token) as UserData;
    } catch (e) {}
    next();
}

const authenticate = (req: Request, res: Response, next: NextFunction): any => {
    if (!req.header('Authorization')) return res.status(HttpStatusCode.Unauthorized).json({error: 'authorization required'});
    if (!req.user) return res.status(HttpStatusCode.Unauthorized).json({error: 'invalid or expired token'});
    next();
};

const authorize = (roles: UserRole[]) => {
    return (req: Request, res: Response, next: NextFunction): any => {
        authenticate(req, res, () => {
            if (!req.user) return res.status(HttpStatusCode.Unauthorized).json({error: 'authorization required'});
            if (!roles.includes(req.user.role)) return res.status(HttpStatusCode.Forbidden).json({error: 'forbidden'});
            next();
        });
    };
};

export const auth = (roles?: UserRole[]) => {
    if (!roles) return authenticate;
    return authorize(roles);
}