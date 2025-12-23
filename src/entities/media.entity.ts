import {Column, Entity, ManyToOne, PrimaryGeneratedColumn} from 'typeorm';
import LocalizedContent from "./localizedContent.entity";

/**
 * @openapi
 * components:
 *   schemas:
 *     Media:
 *       type: object
 *       required:
 *         - type
 *         - content
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *           description: Auto-generated media ID
 *         type:
 *           type: string
 *           maxLength: 5
 *           example: "jpg"
 *           description: type of the media resource on the server
 *         content:
 *           $ref: '#/components/schemas/LocalizedContent'
 */
@Entity()
export default abstract class Media {
    @PrimaryGeneratedColumn()
    id: number

    @Column({length: 32})
    type: string

    @ManyToOne(() => LocalizedContent, event => event.media)
    content: LocalizedContent

    static editable() {
        return [];
    }
}
