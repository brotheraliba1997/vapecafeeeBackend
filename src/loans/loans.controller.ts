import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { LoansService } from './loans.service';
import { CreateLoanDto, RepaymentDto } from './dto/loan.dto';
import { CurrentUser, RequirePermissions } from '../auth/decorators';
import type { AuthUser } from '../auth/auth.types';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { resolveBranch } from '../common/branch-scope';

/**
 * Employee loans and salary advances. Use "type": "loan" | "advance".
 * Loans are cut from salary in monthly installments; advances are cut in
 * full from the next salary.
 */
@Controller('loans')
export class LoansController {
  constructor(private readonly loans: LoansService) {}

  @Post()
  @RequirePermissions('loan.manage')
  create(@Body() dto: CreateLoanDto, @CurrentUser() user: AuthUser) {
    return this.loans.create(dto, { branch: resolveBranch(user) }, user.id);
  }

  /** GET /loans?type=advance&status=active&employee=<id>&branch=<id> */
  @Get()
  @RequirePermissions('loan.read')
  findAll(
    @CurrentUser() user: AuthUser,
    @Query('type') type?: string,
    @Query('status') status?: string,
    @Query('employee') employee?: string,
    @Query('branch') branch?: string,
  ) {
    return this.loans.findAll({
      branch: resolveBranch(user, branch),
      type,
      status,
      employee,
    });
  }

  @Get(':id')
  @RequirePermissions('loan.read')
  findOne(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.loans.findOne(id, { branch: resolveBranch(user) });
  }

  /** Cash repayment outside payroll. */
  @Post(':id/repayments')
  @RequirePermissions('loan.manage')
  repay(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: RepaymentDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.loans.addManualRepayment(id, dto, {
      branch: resolveBranch(user),
    });
  }

  @Delete(':id')
  @HttpCode(204)
  @RequirePermissions('loan.manage')
  remove(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.loans.remove(id, { branch: resolveBranch(user) });
  }
}
