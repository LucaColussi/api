import {Entity, JoinColumn, ManyToOne} from 'typeorm';
import Comment from "./comment.entity";

@Entity()
export default class ReportComment {
    @ManyToOne(() => Comment, content => content.id)
    @JoinColumn({name: 'content_id'})
    content: Comment;
}
