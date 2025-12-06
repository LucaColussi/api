import {DataSource} from 'typeorm';
import UserClass, {Admin, Partner, User} from '../entities/user.entity';
import Content from '../entities/content.entity';
import LocalizedContent from '../entities/localizedContent.entity';
import Post from '../entities/post.entity';
import Event from '../entities/event.entity';
import Comment from '../entities/comment.entity';
import Media from '../entities/media.entity';
import Report from '../entities/report.entity';

export const AppDataSource = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 5432,
    username: process.env.DB_USER || "postgres",
    password: process.env.DB_PASS || "postgres",
    database: process.env.DB_NAME || "postgres",
    entities: [
        UserClass, Admin, Partner, User,
        Content, LocalizedContent, Post, Event, Comment,
        Media, Report
    ],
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