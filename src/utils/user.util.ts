import UserClassController from "../controllers/userClass.controller";

export async function getUser(email: string) {
    const args = {
        where: {email: email.toLowerCase()},
        select: {password: true, email: true, role: true, id: true}
    };
    return await UserClassController.getOne(args);
}
