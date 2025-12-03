import {UserRole} from "../dtos/user.dto";
import AdminController from "../controllers/admin.controller";
import PartnerController from "../controllers/partner.controller";
import UserController from "../controllers/user.controller";

export async function getUser(email: string) {
    const args = {
        where: {email: email.toLowerCase()},
        select: {password: true, email: true, id: true}
    };
    let user = await UserController.getOne(args);
    let role = UserRole.user;
    if (user) return {user, role};

    user = await PartnerController.getOne(args);
    role = UserRole.partner;
    if (user) return {user, role};

    user = await AdminController.getOne(args);
    role = UserRole.admin;
    if (user) return {user, role};

    return {user: null, role: null};
}
