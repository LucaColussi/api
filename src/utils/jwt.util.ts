import jwt from 'jsonwebtoken';
import {UserData} from "../dtos/user.dto";

const secretKey = process.env.JWT_SECRET || "super-secret";

export function verifyUser(token: string) {
    return jwt.verify(token, secretKey) as UserData;
}

export function signUser(payload: UserData) {
    return jwt.sign(payload, secretKey, {expiresIn: '1 day'});
}

export function signAirline(payload: { email: string, icao: string }) {
    return jwt.sign(payload, secretKey, {expiresIn: '7 days'})
}