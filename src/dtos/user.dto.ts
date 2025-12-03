export enum UserRole {
    admin = 'admin',
    partner = 'partner',
    user = 'user',
}

export interface UserData {
    id: number,
    username: string,
    email: string,
    role: UserRole
}