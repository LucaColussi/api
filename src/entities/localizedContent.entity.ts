import {ChildEntity, Column, OneToMany, TableInheritance} from 'typeorm';
import Content from "./content.entity";
import Comment from "./comment.entity";
import Media from "./media.entity";

/**
 * @openapi
 * components:
 *   schemas:
 *     LocalizedContent:
 *       allOf:
 *         - $ref: '#/components/schemas/Content'
 *         - type: object
 *           description: Content with geographic location (Post, Event)
 *           required:
 *             - latitude
 *             - longitude
 *           properties:
 *             latitude:
 *               type: number
 *               format: float
 *               example: 45.4642
 *               description: Geographic latitude
 *             longitude:
 *               type: number
 *               format: float
 *               example: 9.1900
 *               description: Geographic longitude
 *             comments:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Comment'
 *               description: Comments on this content
 *             media:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Media'
 *               description: Media attachments
 *       discriminator:
 *         propertyName: type_localized
 *         mapping:
 *           Post: '#/components/schemas/Post'
 *           Event: '#/components/schemas/Event'
 */
@ChildEntity()
@TableInheritance({column: {type: "varchar", name: "type_localized"}})
export default class LocalizedContent extends Content {
    @Column({type: 'real'})
    latitude: number;

    @Column({type: 'real'})
    longitude: number;

    @OneToMany(() => Comment, comment => comment.content)
    comments: Comment[];

    comments_count: number;

    @OneToMany(() => Media, media => media.content)
    media: Media[];

    static editable() {
        return super.editable().concat(['latitude', 'longitude']);
    }
}
