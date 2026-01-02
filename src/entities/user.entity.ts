import {
    BeforeInsert,
    BeforeUpdate,
    ChildEntity,
    Column,
    CreateDateColumn,
    DeleteDateColumn,
    Entity,
    Index,
    PrimaryGeneratedColumn,
    TableInheritance
} from 'typeorm';
import bcrypt from "bcrypt";
import {UserRole} from "../dtos/user.dto";

/**
 * @openapi
 * components:
 *   schemas:
 *     UserClass:
 *       type: object
 *       description: Base schema for all user types (Admin, Partner, User)
 *       required:
 *         - email
 *         - password
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *           description: Auto-generated user ID
 *         email:
 *           type: string
 *           format: email
 *           example: user@example.com
 *           description: User's email address
 *         password:
 *           type: string
 *           format: password
 *           description: Hashed password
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
 *         propertyName: role
 *         mapping:
 *           Admin: '#/components/schemas/Admin'
 *           Partner: '#/components/schemas/Partner'
 *           User: '#/components/schemas/User'
 */
@Entity()
@TableInheritance({column: 'role'})
export default class UserClass {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'enum', enum: UserRole })
    role: UserRole;

    @Index()
    @Column({unique: true, nullable: true})
    username?: string;

    @Index()
    @Column({unique: true})
    email: string;

    @Column({select: false})
    password: string;

    @DeleteDateColumn()
    deleted_at: Date;

    @CreateDateColumn()
    created_at: Date;

    static editable() {
        return ['email', 'password'];
    }

    @BeforeInsert()
    @BeforeUpdate()
    sanitizeCredentials() {
        this.email = this.email.toLowerCase();
        this.password = bcrypt.hashSync(this.password, 12);
    }

    async checkPassword(p: string) {
        return await bcrypt.compare(p, this.password);
    }
}

/**
 * @openapi
 * components:
 *   schemas:
 *     Admin:
 *       type: object
 *       required:
 *         - email
 *         - password
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *           description: Auto-generated admin ID
 *         email:
 *           type: string
 *           format: email
 *           example: admin@example.com
 *           description: Admin's email address
 *         password:
 *           type: string
 *           format: password
 *           description: Hashed password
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
@ChildEntity(UserRole.admin)
export class Admin extends UserClass {}

/**
 * @openapi
 * components:
 *   schemas:
 *     Partner:
 *       type: object
 *       required:
 *         - username
 *         - email
 *         - password
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *           description: Auto-generated partner ID
 *         username:
 *           type: string
 *           example: "Disaster Relief Org"
 *           description: Name of the partner organization
 *         email:
 *           type: string
 *           format: email
 *           example: partner@example.com
 *           description: Partner's email address
 *         password:
 *           type: string
 *           format: password
 *           description: Hashed password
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
@ChildEntity(UserRole.partner)
export class Partner extends UserClass {
    declare username: string;

    static editable() {
        return super.editable().concat(['username']);
    }
}

/**
 * @openapi
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       required:
 *         - username
 *         - email
 *         - password
 *       properties:
 *         id:
 *           type: integer
 *           example: 1
 *           description: Auto-generated user ID
 *         username:
 *           type: string
 *           example: "user123"
 *           description: Username of the user
 *         email:
 *           type: string
 *           format: email
 *           example: user@example.com
 *           description: User's email address
 *         password:
 *           type: string
 *           format: password
 *           description: Hashed password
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
// TODO: check if name user gives any problems with postgres
@ChildEntity(UserRole.user)
export class User extends UserClass {
    declare username: string;

    static editable() {
        return super.editable().concat(['username']);
    }
}
