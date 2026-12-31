import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { IsEmail, IsString } from 'class-validator';
import { CurrentUser, Public } from './decorators';
import type { AuthUser, JwtPayload } from './auth.types';
import { UsersService } from '../users/users.service';

class LoginDto {
  @IsEmail()
  email: string;

  @IsString()
  password: string;
}

@Controller('auth')
export class AuthController {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  @Public()
  @Post('login')
  @HttpCode(200)
  async login(@Body() dto: LoginDto) {
    const userId = await this.users.verifyCredentials(dto.email, dto.password);
    if (!userId) throw new UnauthorizedException('Invalid email or password');
    const payload: JwtPayload = { sub: userId };
    return {
      accessToken: await this.jwt.signAsync(payload),
      user: await this.users.loadAuthUser(userId),
    };
  }

  /** The logged-in user with their role and current permissions. */
  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return user;
  }
}
