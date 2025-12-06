import {Column, Entity, ManyToOne, PrimaryGeneratedColumn} from 'typeorm';
import LocalizedContent from "./localizedContent.entity";

/**
 * @openapi
 * components:
 *   schemas:
 *     Media:
 *       type: object
 *       required:
 *         - path
 *         - content
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *           description: Auto-generated media ID
 *         path:
 *           type: string
 *           maxLength: 500
 *           example: "/media/image.jpg"
 *           description: path of the media resource on the server
 *         content:
 *           $ref: '#/components/schemas/LocalizedContent'
 */
@Entity()
export default abstract class Media {
    @PrimaryGeneratedColumn()
    id: number

    @Column({length: 500})
    path: string

    @ManyToOne(() => LocalizedContent, event => event.media)
    content: LocalizedContent

    static editable() {
        return [];
    }
}
