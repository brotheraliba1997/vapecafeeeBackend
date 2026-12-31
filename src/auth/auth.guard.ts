import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { IS_PUBLIC_KEY, PERMISSIONS_KEY } from './decorators';
import { AuthUser, JwtPayload } from './auth.types';
import { UsersService } from '../users/users.service';

/**
 * Global guard: every route needs a valid Bearer token unless marked
 * @Public(), and the user's role must hold the route's @RequirePermissions().
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
    private readonly users: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const targets = [context.getHandler(), context.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, targets)) {
      return true;
    }

    const req = context
      .switchToHttp()
      .getRequest<Request & { user?: AuthUser }>();
    const [scheme, token] = req.headers.authorization?.split(' ') ?? [];
    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedException('Login required');
    }

    let payload: JwtPayload;
    try {
      payload = await this.jwt.verifyAsync<JwtPayload>(token);
    } catch {
      throw new UnauthorizedException('Session expired, please log in again');
    }

    const user = await this.users.loadAuthUser(payload.sub);
    if (!user) throw new UnauthorizedException('Account not found or disabled');
    req.user = user;

    const required =
      this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, targets) ??
      [];
    if (user.role.isSystem) return true;
    const missing = required.filter((p) => !user.role.permissions.includes(p));
    if (missing.length) {
      throw new ForbiddenException(
        `Your role "${user.role.name}" lacks: ${missing.join(', ')}`,
      );
    }
    return true;
  }
}
