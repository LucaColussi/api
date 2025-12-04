import {Entity, ManyToOne} from 'typeorm';
import Media from "./media.entity";
import Post from "./post.entity";

@Entity()
export default class MediaPost extends Media {
    @ManyToOne(() => Post, post => post.media)
    content: Post
}
