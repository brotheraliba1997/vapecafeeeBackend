import { JwtService } from '@nestjs/jwt';
import type { AuthUser } from './auth.types';
import { UsersService } from '../users/users.service';
declare class LoginDto {
    email: string;
    password: string;
}
export declare class AuthController {
    private readonly users;
    private readonly jwt;
    constructor(users: UsersService, jwt: JwtService);
    login(dto: LoginDto): Promise<{
        accessToken: string;
        user: AuthUser | null;
    }>;
    me(user: AuthUser): AuthUser;
}
export {};
