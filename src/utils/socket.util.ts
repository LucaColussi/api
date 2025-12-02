import {Server} from "socket.io";

export interface ServerToClientEvents {
    change: (ticket: number) => void;
}

export interface ClientToServerEvents {
    flight: (room: string) => void;
}

export interface InterServerEvents {}

export interface SocketData {}

export function setSocket(httpServer: any) {
    const io = new Server<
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

    io.on('connection', (socket: any) => {
        socket.on('flight', async (roomId: string) => {
            socket.join(roomId);
        });
    });

    return io;
}
