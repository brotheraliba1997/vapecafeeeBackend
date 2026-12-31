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
import { StockService } from './stock.service';
import { CreateStockCountDto, CreateTransferDto } from './dto/stock.dto';
import { CurrentUser, RequirePermissions } from '../auth/decorators';
import type { AuthUser } from '../auth/auth.types';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { requireBranch, resolveBranch } from '../common/branch-scope';

@Controller('stock')
export class StockController {
  constructor(private readonly stock: StockService) {}

  // ----- Transfers -----

  @Post('transfers')
  @RequirePermissions('stock.transfer')
  createTransfer(
    @Body() dto: CreateTransferDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.stock.createTransfer(
      dto,
      requireBranch(user, dto.fromBranch),
      user.id,
    );
  }

  /** GET /stock/transfers?branch=<id>&from=2026-12-01&to=2026-12-31 */
  @Get('transfers')
  @RequirePermissions('stock.read')
  findTransfers(
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.stock.findTransfers({
      branch: resolveBranch(user, branch),
      from,
      to,
    });
  }

  @Get('transfers/:id')
  @RequirePermissions('stock.read')
  findTransfer(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.stock.findTransfer(id, { branch: resolveBranch(user) });
  }

  /** Cancels the transfer and moves the stock back. */
  @Delete('transfers/:id')
  @HttpCode(204)
  @RequirePermissions('stock.transfer')
  cancelTransfer(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.stock.cancelTransfer(id, { branch: resolveBranch(user) });
  }

  // ----- Stock counts / shortage -----

  @Post('counts')
  @RequirePermissions('stock.count')
  createCount(@Body() dto: CreateStockCountDto, @CurrentUser() user: AuthUser) {
    return this.stock.createCount(
      dto,
      requireBranch(user, dto.branch),
      user.id,
    );
  }

  @Get('counts')
  @RequirePermissions('stock.read')
  findCounts(
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.stock.findCounts({
      branch: resolveBranch(user, branch),
      from,
      to,
    });
  }

  /** GET /stock/shortage?from=&to= : shortage totals per branch. */
  @Get('shortage')
  @RequirePermissions('stock.report')
  shortage(
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.stock.shortageSummary({
      branch: resolveBranch(user, branch),
      from,
      to,
    });
  }

  @Get('counts/:id')
  @RequirePermissions('stock.read')
  findCount(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.stock.findCount(id, { branch: resolveBranch(user) });
  }
}
