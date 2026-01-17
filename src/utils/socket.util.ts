import {Server, Socket} from "socket.io";
import LocalizedContent from "../entities/localizedContent.entity";

export interface ServerToClientEvents {
    content: (content: LocalizedContent) => void;
}

export interface ClientToServerEvents {
    listen: (obj: {latitude: number, longitude: number, radius?: number}) => void;
}

export interface InterServerEvents {}

export interface SocketData {
    object?: any;
}

type AppSocket = Socket<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;
type AppServer = Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>;

let io: AppServer | null = null;

export function getSocket(): AppServer | null {
    return io;
}

function getDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

const LISTENING_ROOM = 'room';

export function notifyNearbyClients(content: LocalizedContent, radiusKm: number = 50) {
    // TODO: remove logs
    console.log(`Socket Notify: within ${radiusKm}km of (${content.latitude}, ${content.longitude}) about ${content.type} ID ${content.id}`);
    if (!io) return;

    const room = io.sockets.adapter.rooms.get(LISTENING_ROOM);
    if (!room) return;

    room.forEach((socketId) => {
        const socket = io!.sockets.sockets.get(socketId) as AppSocket | undefined;
        if (!socket || !socket.data.object) return;
        const {latitude, longitude, radius} = socket.data.object;

        if (latitude !== undefined && longitude !== undefined) {
            const distance = getDistanceKm(latitude, longitude, content.latitude, content.longitude);
            if (distance <= (radius ?? radiusKm)) {
                // TODO: remove logs
                console.log(`Notified socket at (${latitude}, ${longitude}), distance: ${distance.toFixed(2)}km`);
                socket.emit('content', content);
            }
        }
    });
}

export function setSocket(httpServer: any) {
    if (io) return io;

    io = new Server<
        ClientToServerEvents,
        ServerToClientEvents,
        InterServerEvents,
        SocketData
    >(httpServer, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"]
        }
    });

    io.on('connection', (socket: AppSocket) => {
        socket.on('listen', async (obj: {latitude: number, longitude: number, radius?: number}) => {
            console.log('object received:', obj);
            if (obj.latitude !== undefined && obj.longitude !== undefined) {
                socket.data.object = obj;
                socket.join(LISTENING_ROOM);
                // TODO: remove logs
                console.log(`Socket connected: listening at (${obj.latitude}, ${obj.longitude}, radius: ${obj.radius}km)`);
            }
        });
    });

    return io;
}
