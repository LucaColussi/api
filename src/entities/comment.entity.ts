import {ChildEntity, Column, JoinColumn, JoinTable, ManyToMany, ManyToOne} from 'typeorm';
import {User} from "./user.entity";
import Content from "./content.entity";
import LocalizedContent from "./localizedContent.entity";


/**
 * @openapi
 * components:
 *   schemas:
 *     Comment:
 *       type: object
 *       required:
 *         - description
 *         - author
 *         - content
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *           description: Auto-generated comment ID
 *         description:
 *           type: string
 *           maxLength: 1000
 *           example: "This is a comment"
 *           description: Comment text content
 *         author:
 *           $ref: '#/components/schemas/User'
 *         votes:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/User'
 *           description: Users who voted on this comment
 *         content:
 *           $ref: '#/components/schemas/LocalizedContent'
 *         deleted_at:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           description: Timestamp of soft deletion
 *         created_at:
 *           type: string
 *           format: date-time
 *           description: Creation timestamp
 */
@ChildEntity()
export default class Comment extends Content {
    @ManyToMany(() => User)
    @JoinTable({name: 'comment_votes'})
    votes: User[];

    @ManyToOne(() => LocalizedContent, content => content.comments)
    content: LocalizedContent;

    static editable() {
        return ['description'];
    }
}