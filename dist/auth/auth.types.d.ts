export interface AuthUser {
    id: string;
    name: string;
    email: string;
    role: {
        id: string;
        name: string;
        isSystem: boolean;
        permissions: string[];
    };
    branch: {
        id: string;
        name: string;
    } | null;
}
export interface JwtPayload {
    sub: string;
}
