import {Entity, JoinColumn, ManyToOne} from 'typeorm';
import Comment from "./comment.entity";
import Report from "./report.entity";

@Entity()
export default class ReportComment extends Report {
    @ManyToOne(() => Comment, content => content.id)
    @JoinColumn({name: 'content_id'})
    content: Comment;
}
