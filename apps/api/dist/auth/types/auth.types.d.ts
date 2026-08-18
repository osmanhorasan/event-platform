export interface AuthenticatedUser {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    role: string;
    isActive: boolean;
}
export interface AccessTokenPayload {
    sub: string;
    email: string;
    role: string;
    type: 'access';
}
