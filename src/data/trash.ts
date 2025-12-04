import {AppDataSource, connectDB, disconnectDB} from '../config/db';

import Admin from "../entities/admin.entity";
import Comment from "../entities/comment.entity";
import Event from "../entities/event.entity";
import Media from "../entities/media.entity";
import Partner from "../entities/partner.entity";
import Post from "../entities/post.entity";
import Report from "../entities/report.entity";
import User from "../entities/user.entity";

(async () => {
    await connectDB();

    await AppDataSource.getRepository(Admin).query('TRUNCATE TABLE admin RESTART IDENTITY CASCADE;');
    await AppDataSource.getRepository(Comment).query('TRUNCATE TABLE comment RESTART IDENTITY CASCADE;');
    await AppDataSource.getRepository(Event).query('TRUNCATE TABLE event RESTART IDENTITY CASCADE;');
    await AppDataSource.getRepository(Media).query('TRUNCATE TABLE media RESTART IDENTITY CASCADE;');
    await AppDataSource.getRepository(Partner).query('TRUNCATE TABLE partner RESTART IDENTITY CASCADE;');
    await AppDataSource.getRepository(Post).query('TRUNCATE TABLE post RESTART IDENTITY CASCADE;');
    await AppDataSource.getRepository(Report).query('TRUNCATE TABLE report RESTART IDENTITY CASCADE;');
    await AppDataSource.getRepository(User).query('TRUNCATE TABLE user RESTART IDENTITY CASCADE;');

    await disconnectDB();
    console.log('Deleted everything :)');
})();
