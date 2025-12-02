export enum UserRole {
    admin = 'admin',
    airline = 'airline',
    passenger = 'passenger',
}

export interface UserData {
    id: number,
    email: string,
    role: UserRole
}