import {Entity, JoinColumn, ManyToOne} from 'typeorm';
import Post from "./post.entity";

@Entity()
export default class ReportPost {
    @ManyToOne(() => Post, content => content.id)
    @JoinColumn({name: 'content_id'})
    content: Post;
}
