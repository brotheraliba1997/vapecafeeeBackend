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
import { RolesService } from './roles.service';
import { CreateRoleDto, UpdateRoleDto } from './dto/role.dto';
import { UsersService } from '../users/users.service';
import { RequirePermissions } from '../auth/decorators';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';

@Controller('roles')
export class RolesController {
  constructor(
    private readonly roles: RolesService,
    private readonly users: UsersService,
  ) {}

  /** All permissions, grouped, for building the role editor UI. */
  @Get('permissions')
  @RequirePermissions('role.read')
  permissions() {
    return this.roles.getPermissions();
  }

  @Post()
  @RequirePermissions('role.manage')
  create(@Body() dto: CreateRoleDto) {
    return this.roles.create(dto);
  }

  @Get()
  @RequirePermissions('role.read')
  findAll() {
    return this.roles.findAll();
  }

  @Get(':id')
  @RequirePermissions('role.read')
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.roles.findOne(id);
  }

  @Patch(':id')
  @RequirePermissions('role.manage')
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateRoleDto,
  ) {
    return this.roles.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @RequirePermissions('role.manage')
  async remove(@Param('id', ParseObjectIdPipe) id: string) {
    await this.roles.remove(id, await this.users.countByRole(id));
  }
}
