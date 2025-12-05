import {DataSource} from 'typeorm';

export const AppDataSource = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 5432,
    username: process.env.DB_USER || "postgres",
    password: process.env.DB_PASS || "postgres",
    database: process.env.DB_NAME || "postgres",
    entities: ["dist/entities/*.js"],
    synchronize: Boolean(process.env.DB_SYNC ?? true),
    logging: Boolean(process.env.LOGGING),
});

export const connectDB = () => AppDataSource.initialize()
    .then(() => {
        console.log('Connected to Postgres');
    }).catch(err => {
        console.error('Error when connecting to database, error:', err);
        throw err;
    });

export const disconnectDB = async () => {
    if (AppDataSource.isInitialized) {
        await AppDataSource.destroy();
        console.log('Database connection closed');
    }
};