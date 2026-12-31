import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { EmployeesService } from './employees.service';
import {
  CreateEmployeeDto,
  EmployeeExitDto,
  UpdateEmployeeDto,
} from './dto/employee.dto';
import { CurrentUser, RequirePermissions } from '../auth/decorators';
import type { AuthUser } from '../auth/auth.types';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { requireBranch, resolveBranch } from '../common/branch-scope';

@Controller('employees')
export class EmployeesController {
  constructor(private readonly employees: EmployeesService) {}

  @Post()
  @RequirePermissions('employee.manage')
  create(@Body() dto: CreateEmployeeDto, @CurrentUser() user: AuthUser) {
    return this.employees.create(dto, requireBranch(user, dto.branch));
  }

  /** GET /employees?branch=<id>&search=ali&active=true&status=resigned */
  @Get()
  @RequirePermissions('employee.read')
  findAll(
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
    @Query('search') search?: string,
    @Query('active') active?: string,
    @Query('status') status?: string,
  ) {
    return this.employees.findAll({
      branch: resolveBranch(user, branch),
      search,
      active,
      status,
    });
  }

  @Get(':id')
  @RequirePermissions('employee.read')
  findOne(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.employees.findOne(id, { branch: resolveBranch(user) });
  }

  @Patch(':id')
  @RequirePermissions('employee.manage')
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateEmployeeDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.employees.update(id, dto, { branch: resolveBranch(user) });
  }

  /**
   * Employee left the company ("no more in this company").
   * Body: { status: "resigned" | "terminated", leftDate, reason? }
   */
  @Post(':id/exit')
  @RequirePermissions('employee.manage')
  exit(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: EmployeeExitDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.employees.exit(id, dto, { branch: resolveBranch(user) });
  }

  @Post(':id/rejoin')
  @RequirePermissions('employee.manage')
  rejoin(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.employees.rejoin(id, { branch: resolveBranch(user) });
  }

  /** Deactivates the employee (history such as loans and payslips is kept). */
  @Delete(':id')
  @RequirePermissions('employee.manage')
  deactivate(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.employees.update(
      id,
      { isActive: false },
      { branch: resolveBranch(user) },
    );
  }
}
