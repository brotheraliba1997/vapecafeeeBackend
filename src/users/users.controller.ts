import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';
import { CurrentUser, RequirePermissions } from '../auth/decorators';
import type { AuthUser } from '../auth/auth.types';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Post()
  @RequirePermissions('user.manage')
  create(@Body() dto: CreateUserDto) {
    return this.users.create(dto);
  }

  @Get()
  @RequirePermissions('user.read')
  findAll() {
    return this.users.findAll();
  }

  @Get(':id')
  @RequirePermissions('user.read')
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.users.findOne(id);
  }

  @Patch(':id')
  @RequirePermissions('user.manage')
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateUserDto,
    @CurrentUser() me: AuthUser,
  ) {
    return this.users.update(id, dto, me.id);
  }

  @Delete(':id')
  @HttpCode(204)
  @RequirePermissions('user.manage')
  remove(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() me: AuthUser,
  ) {
    return this.users.remove(id, me.id);
  }
}
