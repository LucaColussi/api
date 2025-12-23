import jwt from 'jsonwebtoken';
import UserClass from "../entities/user.entity";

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