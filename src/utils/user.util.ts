import PassengerController from "../controllers/passenger.controller";
import {UserRole} from "../dtos/user.dto";
import AirlineController from "../controllers/airline.controller";
import AdminController from "../controllers/admin.controller";

export async function getUser(email: string) {
    const args = {
        where: {email: email.toLowerCase()},
        select: {password: true, email: true, id: true}
    };
    let user = await PassengerController.getOne(args);
    let role = UserRole.passenger;
    if (user) return {user, role};

    user = await AirlineController.getOne(args);
    role = UserRole.airline;
    if (user) return {user, role};

    user = await AdminController.getOne(args);
    role = UserRole.admin;
    if (user) return {user, role};

    return {user: null, role: null};
}
