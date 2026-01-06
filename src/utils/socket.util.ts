import {Server, Socket} from "socket.io";

export interface ServerToClientEvents {
    content: (id: number, type: string) => void;
}

export interface ClientToServerEvents {
    listen: (latitude: number, longitude: number) => void;
}

export interface InterServerEvents {}

export interface SocketData {
    latitude?: number;
    longitude?: number;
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

export function notifyNearbyClients(contentId: number, type: 'post' | 'event', latitude: number, longitude: number, radiusKm: number = 50) {
    if (!io) return;

    io.sockets.sockets.forEach((socket: AppSocket) => {
        const lat = socket.data.latitude;
        const lon = socket.data.longitude;

        if (lat !== undefined && lon !== undefined) {
            const distance = getDistanceKm(lat, lon, latitude, longitude);
            if (distance <= radiusKm) {
                socket.emit('content', contentId, type);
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
        socket.on('listen', async (latitude: number, longitude: number) => {
            socket.data.latitude = latitude;
            socket.data.longitude = longitude;
        });
    });

    return io;
}
