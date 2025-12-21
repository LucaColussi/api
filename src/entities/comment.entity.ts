import {ChildEntity, ManyToOne} from 'typeorm';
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
 *           $ref: '#/components/schemas/UserClass'
 *         votes:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/UserClass'
 *           description: Users who voted on this comment
 *         votes_count:
 *           type: integer
 *           example: 5
 *           description: Number of votes of the comment
 *         has_voted:
 *           type: boolean
 *           example: true
 *           description: Whether the current user has voted the comment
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
    @ManyToOne(() => LocalizedContent, content => content.comments)
    content: LocalizedContent;

    static editable() {
        return super.editable();
    }
}