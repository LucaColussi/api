import jwt from 'jsonwebtoken';
import UserClass from "../entities/user.entity";
import Event from "../entities/event.entity";

const secretKey = process.env.JWT_SECRET || "super-secret";

export function verifyUser(token: string) {
    return jwt.verify(token, secretKey) as UserClass;
}

export function signUser(payload: object) {
    return jwt.sign(payload, secretKey, {expiresIn: '1 day'});
}

export function signPartner(payload: object) {
    return jwt.sign(payload, secretKey, {expiresIn: '7 day'});
}

export function generateTicket(payload: {[key: string]: any}) {
    return jwt.sign(payload, secretKey, {expiresIn: '1 year'});
}

export function validateTicket(token: string) {
    return jwt.verify(token, secretKey) as {[key: string]: any};
}