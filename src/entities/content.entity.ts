import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
    TableInheritance
} from 'typeorm';
import {User} from "./user.entity";

/**
 * @openapi
 * components:
 *   schemas:
 *     Content:
 *       type: object
 *       description: Base schema for all content types (Post, Event, Comment)
 *       required:
 *         - description
 *         - author
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *           description: Auto-generated content ID
 *         description:
 *           type: string
 *           maxLength: 2000
 *           example: "Content description"
 *           description: Content text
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
 *       discriminator:
 *         propertyName: type
 *         mapping:
 *           Post: '#/components/schemas/Post'
 *           Event: '#/components/schemas/Event'
 *           Comment: '#/components/schemas/Comment'
 */
@Entity()
@TableInheritance({column: {type: "varchar", name: "type"}})
export default class Content {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({length: 2000})
    description: string;

    @ManyToOne(() => User)
    @JoinColumn({name: 'author_id'})
    author: User;

    @DeleteDateColumn()
    deleted_at: Date;

    @CreateDateColumn()
    created_at: Date;

    static editable() {
        return ['description'];
    }
}
