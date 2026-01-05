import express from 'express';
import path from 'path';
import {connectDB, disconnectDB} from './config/db';
import {setRoutes} from './routes';
import cors from 'cors';
import logMiddleware from './middlewares/log.middleware';
import {tryAuth} from "./middlewares/auth.middleware";
import {setSocket} from "./utils/socket.util";
import {createServer} from 'http';
import setupSwagger from "./swagger";
import AdminController from "./controllers/admin.controller";
import fileUpload from 'express-fileupload';
import MediaController from "./controllers/media.controller";

export let io: any = null;

async function closeApp(code = 0): Promise<void> {
    await disconnectDB();
    console.log('Process terminated');
    process.exit(code);
}

function handleSignals(server: any): void {
    process.on('SIGTERM', () => {
        console.log('SIGTERM received, shutting down gracefully');
        server.close(async () => {
            await closeApp(0);
        });
    });

    process.on('SIGINT', () => {
        console.log('SIGINT received, shutting down gracefully');
        server.close(async () => {
            await closeApp(0);
        });
    });
}

async function initApp(): Promise<void> {
    try {
        await connectDB();

        AdminController.getCount().then((count: number) => {
            if (count === 0) AdminController.insert({email: 'a@a.c', password: 'a'}).then(() => {
                console.log('Admin inserted');
            });
        });

        const app = express();

        app.use(cors({
            origin: '*',
            credentials: true
        }));

        app.use(express.json({limit: '1mb'}));

        app.use(express.urlencoded({ extended: true }));

        app.use(fileUpload({
            limits: { fileSize: 50 * 1024 * 1024 },
            useTempFiles: false,
        }));

        app.use('/uploads', express.static(MediaController.UPLOAD_DIR));
        app.use('/', express.static(path.join(__dirname, '../static')));
        
        app.use(logMiddleware);
        app.use(tryAuth);

        setRoutes(app);
        setupSwagger(app);

        const httpServer = createServer(app);
        io = setSocket(httpServer);

        const PORT: number = parseInt(process.env.PORT ?? '3000') || 3000;
        const server = httpServer.listen(PORT, () => {
            console.log(`Server started on port ${PORT}`);
        });

        handleSignals(server);
    } catch (error) {
        console.error('Failed to start application:', error);
        await closeApp(1);
    }
}

initApp().catch((error) => {
    console.error('Unhandled error during startup:', error);
    process.exit(1);
});
