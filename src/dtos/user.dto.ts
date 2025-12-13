export enum UserRole {
    admin = 'admin',
    partner = 'partner',
    user = 'user',
    anonymous = 'anonymous'
}

export interface UserData {
    id: number,
    name?: string,
    username?: string,
    email: string,
    role: UserRole
}

export const UserAll = [UserRole.user, UserRole.partner, UserRole.admin];
export const UserSpecial = [UserRole.partner, UserRole.admin];
export const UserUsers = [UserRole.user, UserRole.partner];