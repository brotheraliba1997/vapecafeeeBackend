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
import { FinanceService } from './finance.service';
import { RecurringService } from './recurring.service';
import { BillsService } from './bills.service';
import {
  CreateBillDto,
  CreateFinanceCategoryDto,
  CreateRecurringDto,
  CreateTransactionDto,
  PayBillDto,
  UpdateBillDto,
  UpdateFinanceCategoryDto,
  UpdateRecurringDto,
  UpdateTransactionDto,
} from './dto/finance.dto';
import { CurrentUser, RequirePermissions } from '../auth/decorators';
import type { AuthUser } from '../auth/auth.types';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { requireBranch, resolveBranch } from '../common/branch-scope';

@Controller('finance')
export class FinanceController {
  constructor(
    private readonly finance: FinanceService,
    private readonly recurring: RecurringService,
    private readonly bills: BillsService,
  ) {}

  // ----- Categories -----

  @Post('categories')
  @RequirePermissions('finance.manage')
  createCategory(@Body() dto: CreateFinanceCategoryDto) {
    return this.finance.createCategory(dto);
  }

  /** GET /finance/categories?type=expense */
  @Get('categories')
  @RequirePermissions('finance.read')
  findCategories(@Query('type') type?: string) {
    return this.finance.findCategories(type);
  }

  @Patch('categories/:id')
  @RequirePermissions('finance.manage')
  updateCategory(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateFinanceCategoryDto,
  ) {
    return this.finance.updateCategory(id, dto);
  }

  // ----- Expenses & other income -----

  @Post('transactions')
  @RequirePermissions('finance.manage')
  create(@Body() dto: CreateTransactionDto, @CurrentUser() user: AuthUser) {
    return this.finance.create(dto, requireBranch(user, dto.branch), user.id);
  }

  /** GET /finance/transactions?type=expense&category=<id>&branch=<id>&from=&to=&source=manual|recurring|bill */
  @Get('transactions')
  @RequirePermissions('finance.read')
  findAll(
    @CurrentUser() user: AuthUser,
    @Query('type') type?: string,
    @Query('category') category?: string,
    @Query('source') source?: string,
    @Query('branch') branch?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.finance.findAll({
      branch: resolveBranch(user, branch),
      type,
      category,
      source,
      from,
      to,
    });
  }

  @Get('transactions/:id')
  @RequirePermissions('finance.read')
  findOne(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.finance.findOne(id, { branch: resolveBranch(user) });
  }

  @Patch('transactions/:id')
  @RequirePermissions('finance.manage')
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateTransactionDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.finance.update(id, dto, { branch: resolveBranch(user) });
  }

  @Delete('transactions/:id')
  @HttpCode(204)
  @RequirePermissions('finance.manage')
  remove(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.finance.remove(id, { branch: resolveBranch(user) });
  }

  /** GET /finance/profit-loss?from=2026-12-01&to=2026-12-31&branch=<id> */
  @Get('profit-loss')
  @RequirePermissions('finance.report')
  profitAndLoss(
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.finance.profitAndLoss({
      branch: resolveBranch(user, branch),
      from,
      to,
    });
  }

  // ----- Recurring expenses -----

  @Post('recurring')
  @RequirePermissions('finance.manage')
  createRecurring(
    @Body() dto: CreateRecurringDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.recurring.create(dto, requireBranch(user, dto.branch), user.id);
  }

  @Get('recurring')
  @RequirePermissions('finance.read')
  findRecurring(
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
    @Query('active') active?: string,
  ) {
    return this.recurring.findAll({
      branch: resolveBranch(user, branch),
      active,
    });
  }

  /** Books any due entries now instead of waiting for the hourly check. */
  @Post('recurring/run')
  @RequirePermissions('finance.manage')
  async runRecurring() {
    return { booked: await this.recurring.runDue() };
  }

  @Get('recurring/:id')
  @RequirePermissions('finance.read')
  findRecurringOne(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.recurring.findOne(id, { branch: resolveBranch(user) });
  }

  @Patch('recurring/:id')
  @RequirePermissions('finance.manage')
  updateRecurring(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateRecurringDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.recurring.update(id, dto, { branch: resolveBranch(user) });
  }

  /** Stops future entries; already-booked entries stay. */
  @Delete('recurring/:id')
  @RequirePermissions('finance.manage')
  stopRecurring(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.recurring.stop(id, { branch: resolveBranch(user) });
  }

  // ----- Utility bills -----

  @Post('bills')
  @RequirePermissions('bill.manage')
  createBill(@Body() dto: CreateBillDto, @CurrentUser() user: AuthUser) {
    return this.bills.create(dto, requireBranch(user, dto.branch), user.id);
  }

  /** GET /finance/bills?status=unpaid&overdue=true&dueWithin=7&type=electricity&month=2026-12 */
  @Get('bills')
  @RequirePermissions('bill.read')
  findBills(
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
    @Query('status') status?: string,
    @Query('type') type?: string,
    @Query('month') month?: string,
    @Query('overdue') overdue?: string,
    @Query('dueWithin') dueWithin?: string,
  ) {
    return this.bills.findAll({
      branch: resolveBranch(user, branch),
      status,
      type,
      month,
      overdue,
      dueWithin,
    });
  }

  @Get('bills/:id')
  @RequirePermissions('bill.read')
  findBill(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.bills.findOne(id, { branch: resolveBranch(user) });
  }

  @Patch('bills/:id')
  @RequirePermissions('bill.manage')
  updateBill(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateBillDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.bills.update(id, dto, { branch: resolveBranch(user) });
  }

  @Post('bills/:id/pay')
  @RequirePermissions('bill.manage')
  payBill(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: PayBillDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.bills.pay(id, dto, { branch: resolveBranch(user) }, user.id);
  }

  @Post('bills/:id/unpay')
  @RequirePermissions('bill.manage')
  unpayBill(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.bills.unpay(id, { branch: resolveBranch(user) });
  }

  @Delete('bills/:id')
  @HttpCode(204)
  @RequirePermissions('bill.manage')
  removeBill(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.bills.remove(id, { branch: resolveBranch(user) });
  }
}
