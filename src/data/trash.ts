import {AppDataSource, connectDB, disconnectDB} from '../config/db';

import Comment from "../entities/comment.entity";
import Event from "../entities/event.entity";
import Media from "../entities/media.entity";
import Post from "../entities/post.entity";
import Report from "../entities/report.entity";
import UserClass from "../entities/user.entity";

(async () => {
    await connectDB();

    await AppDataSource.getRepository(UserClass).query('TRUNCATE TABLE user_class RESTART IDENTITY CASCADE;');
    // await AppDataSource.getRepository(Comment).query('TRUNCATE TABLE comment RESTART IDENTITY CASCADE;');
    // await AppDataSource.getRepository(Event).query('TRUNCATE TABLE event RESTART IDENTITY CASCADE;');
    // await AppDataSource.getRepository(Media).query('TRUNCATE TABLE media RESTART IDENTITY CASCADE;');
    // await AppDataSource.getRepository(Post).query('TRUNCATE TABLE post RESTART IDENTITY CASCADE;');
    // await AppDataSource.getRepository(Report).query('TRUNCATE TABLE report RESTART IDENTITY CASCADE;');

    await disconnectDB();
    console.log('Deleted everything :)');
})();
