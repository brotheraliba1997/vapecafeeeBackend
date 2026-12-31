import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { PayrollService } from './payroll.service';
import { GeneratePayrollDto, UpdatePayslipDto } from './dto/payroll.dto';
import { CurrentUser, RequirePermissions } from '../auth/decorators';
import type { AuthUser } from '../auth/auth.types';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { resolveBranch } from '../common/branch-scope';

@Controller('payroll')
export class PayrollController {
  constructor(private readonly payroll: PayrollService) {}

  /** Body: { "month": "2026-12", "branch": "<optional id>" } */
  @Post('generate')
  @RequirePermissions('payroll.manage')
  generate(@Body() dto: GeneratePayrollDto, @CurrentUser() user: AuthUser) {
    return this.payroll.generate(dto.month, resolveBranch(user, dto.branch));
  }

  /** GET /payroll?month=2026-12&status=draft&employee=<id>&branch=<id> */
  @Get()
  @RequirePermissions('payroll.read')
  findAll(
    @CurrentUser() user: AuthUser,
    @Query('month') month?: string,
    @Query('status') status?: string,
    @Query('employee') employee?: string,
    @Query('branch') branch?: string,
  ) {
    return this.payroll.findAll({
      branch: resolveBranch(user, branch),
      month,
      status,
      employee,
    });
  }

  @Get(':id')
  @RequirePermissions('payroll.read')
  findOne(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.payroll.findOne(id, { branch: resolveBranch(user) });
  }

  /** Change allowance / bonus / other deduction on a draft. */
  @Patch(':id')
  @RequirePermissions('payroll.manage')
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdatePayslipDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.payroll.update(id, dto, { branch: resolveBranch(user) });
  }

  @Post(':id/refresh')
  @RequirePermissions('payroll.manage')
  refresh(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.payroll.refresh(id, { branch: resolveBranch(user) });
  }

  /** Marks the salary paid and deducts loans/advances. */
  @Post(':id/pay')
  @RequirePermissions('payroll.manage')
  pay(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.payroll.pay(id, { branch: resolveBranch(user) });
  }

  @Post(':id/revert')
  @RequirePermissions('payroll.manage')
  revert(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.payroll.revert(id, { branch: resolveBranch(user) });
  }

  @Delete(':id')
  @HttpCode(204)
  @RequirePermissions('payroll.manage')
  remove(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.payroll.remove(id, { branch: resolveBranch(user) });
  }
}
