import {ChildEntity, Column, JoinTable, ManyToMany} from 'typeorm';
import LocalizedContent from "./localizedContent.entity";
import {User} from "./user.entity";

export enum PostCategoryType {
    HURRICANE = 'hurricane',
    FLOOD = 'flood',
    FIRE = 'fire',
    EARTHQUAKE = 'earthquake',
    OTHER = 'other',
}

/**
 * @openapi
 * components:
 *   schemas:
 *     PostCategoryType:
 *       type: string
 *       enum:
 *         - hurricane
 *         - flood
 *         - fire
 *         - earthquake
 *         - other
 *       description: Category type for posts
 *     Post:
 *       type: object
 *       required:
 *         - description
 *         - latitude
 *         - longitude
 *         - category
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *           description: Auto-generated post ID
 *         description:
 *           type: string
 *           example: "Flood warning in the area"
 *           description: Post description
 *         latitude:
 *           type: number
 *           format: float
 *           example: 45.4642
 *           description: Post location latitude
 *         longitude:
 *           type: number
 *           format: float
 *           example: 9.1900
 *           description: Post location longitude
 *         category:
 *           $ref: '#/components/schemas/PostCategoryType'
 *         votes:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/User'
 *           description: Users who voted on this post
 *         author:
 *           $ref: '#/components/schemas/User'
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
export default class Post extends LocalizedContent {
    @Column({
        type: 'enum',
        enum: PostCategoryType,
        default: PostCategoryType.FLOOD,
    })
    category: PostCategoryType;

    @ManyToMany(() => User)
    @JoinTable({name: 'post_votes'})
    votes: User[];

    static editable() {
        return LocalizedContent.editable().concat(['category']);
    }
}
