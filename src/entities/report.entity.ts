import {
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    JoinColumn,
    ManyToOne,
    PrimaryGeneratedColumn,
} from 'typeorm';
import UserClass from "./user.entity";
import Content from "./content.entity";

/**
 * @openapi
 * components:
 *   schemas:
 *     Report:
 *       type: object
 *       required:
 *         - reason
 *         - author
 *         - content
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *           description: Auto-generated report ID
 *         reason:
 *           type: string
 *           maxLength: 1000
 *           example: "Inappropriate content"
 *           description: Reason for the report
 *         author:
 *           $ref: '#/components/schemas/UserClass'
 *         content:
 *           $ref: '#/components/schemas/Content'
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
@Entity()
export default abstract class Report {
    @PrimaryGeneratedColumn()
    id: number

    @Column({length: 1000})
    reason: string;

    @ManyToOne(() => UserClass)
    @JoinColumn({name: 'author_id'})
    author: UserClass;

    @ManyToOne(() => Content)
    @JoinColumn({name: 'content_id'})
    content: Content;

    @DeleteDateColumn()
    deleted_at: Date;

    @CreateDateColumn()
    created_at: Date;

    static editable() {
        return ['reason'];
    }
}