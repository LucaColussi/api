import fs from 'fs';
import {connectDB, disconnectDB} from '../config/db';
import UserController from "../controllers/user.controller";

const path = './src/data/';

function splitmix32(a: number) {
    return function() {
        a |= 0;
        a = a + 0x9e3779b9 | 0;
        let t = a ^ a >>> 16;
        t = Math.imul(t, 0x21f0aaad);
        t = t ^ t >>> 15;
        t = Math.imul(t, 0x735a2d97);
        return ((t = t ^ t >>> 15) >>> 0) / 4294967296;
    }
}

const SEED = 12345;
const random = splitmix32(SEED);

function getRandom(list: any[]): any {
    return list[Math.floor(random() * list.length)];
}

async function insertUsers() {
    if (await UserController.getCount() !== 0) return;

    const amount = 5000;
    const users = new Array(amount);
    for (let i = 1; i <= amount; ++i) {
        users[i] = {
            username: `user${i.toString().padStart(4, '0')}`,
            email: `u${i}@a.c`,
            password: 'a',
        };
    }

    await UserController.insert(users);
}

async function insertAirportsAircraft() {}

async function insertFlights() {}

async function insertTicketsBookings() {}

async function executeLog(f: Function, message: string) {
    console.time(message);
    await f();
    console.timeLog(message);
}

(async () => {
    await connectDB();

    await executeLog(insertUsers, 'inserted all users');
    await executeLog(insertAirportsAircraft, 'inserted all airports and aircraft');
    await executeLog(insertFlights, 'inserted all flights and ticket types');
    await executeLog(insertTicketsBookings, 'inserted all tickets and bookings');

    await disconnectDB();
    console.log('inserted everything :)');
})();

