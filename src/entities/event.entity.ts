import {ChildEntity, Column, JoinTable, ManyToMany,} from 'typeorm';
import LocalizedContent from "./localizedContent.entity";
import UserClass from "./user.entity";

export enum EventCategoryType {
    LEARNING = 'learning',
    CLEANING = 'cleaning',
    PLANTING = 'planting',
    EMERGENCY = 'emergency',
    OTHER = 'other',
}

/**
 * @openapi
 * components:
 *   schemas:
 *     EventCategoryType:
 *       type: string
 *       enum:
 *         - learning
 *         - cleaning
 *         - planting
 *         - emergency
 *         - other
 *       description: Category type for events
 *     Event:
 *       type: object
 *       required:
 *         - title
 *         - description
 *         - latitude
 *         - longitude
 *         - event_type
 *         - max_participants
 *         - start_date
 *         - end_date
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *           description: Auto-generated event ID
 *         title:
 *           type: string
 *           maxLength: 200
 *           example: "Community Cleanup"
 *           description: Event title
 *         description:
 *           type: string
 *           maxLength: 2000
 *           example: "Community cleanup event"
 *           description: Event description
 *         latitude:
 *           type: number
 *           format: float
 *           example: 45.4642
 *           description: Event location latitude
 *         longitude:
 *           type: number
 *           format: float
 *           example: 9.1900
 *           description: Event location longitude
 *         event_type:
 *           $ref: '#/components/schemas/EventCategoryType'
 *         votes:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/UserClass'
 *           description: Users who voted on this event
 *         participants:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/UserClass'
 *           description: Users participating in this event
 *         max_participants:
 *           type: integer
 *           example: 50
 *           description: Maximum number of participants allowed
 *         participants_count:
 *           type: integer
 *           example: 10
 *           description: Current number of participants
 *         is_participating:
 *           type: boolean
 *           example: false
 *           description: Whether the current user is participating
 *         votes_count:
 *           type: integer
 *           example: 5
 *           description: Number of votes for the event
 *         has_voted:
 *           type: boolean
 *           example: true
 *           description: Whether the current user has voted for the event
 *         start_date:
 *           type: string
 *           format: date-time
 *           description: Event start date and time
 *         end_date:
 *           type: string
 *           format: date-time
 *           description: Event end date and time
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
export default class Event extends LocalizedContent {
    @Column({
        type: 'enum',
        enum: EventCategoryType,
        default: EventCategoryType.CLEANING,
    })
    event_type: EventCategoryType;

    @Column({length: 200})
    title: string;

    @ManyToMany(() => UserClass)
    @JoinTable({name: 'participants'})
    participants: UserClass[];

    participants_count: number;

    is_participating: boolean;

    @Column({type: 'int'})
    max_participants: number;

    @Column()
    start_date: Date;

    @Column()
    end_date: Date;

    static editable() {
        return super.editable().concat(['title', 'start_date', 'end_date', 'event_type', 'max_participants']);
    }
}
