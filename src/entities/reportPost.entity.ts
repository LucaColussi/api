import {Entity, JoinColumn, ManyToOne} from 'typeorm';
import Post from "./post.entity";
import Report from "./report.entity";

@Entity()
export default class ReportPost extends Report {
    @ManyToOne(() => Post, content => content.id)
    @JoinColumn({name: 'content_id'})
    content: Post;
}
