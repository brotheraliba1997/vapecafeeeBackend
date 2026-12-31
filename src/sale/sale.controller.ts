import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  StreamableFile,
} from '@nestjs/common';
import { SaleService } from './sale.service';
import { InvoiceService } from './invoice.service';
import { CreateSaleDto } from './dto/create-sale.dto';
import { UpdateSaleDto } from './dto/update-sale.dto';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { CurrentUser, RequirePermissions } from '../auth/decorators';
import type { AuthUser } from '../auth/auth.types';
import { requireBranch, resolveBranch } from '../common/branch-scope';

@Controller('sales')
export class SaleController {
  constructor(
    private readonly saleService: SaleService,
    private readonly invoiceService: InvoiceService,
  ) {}

  @Post()
  @RequirePermissions('sale.create')
  create(@Body() dto: CreateSaleDto, @CurrentUser() user: AuthUser) {
    return this.saleService.create(
      dto,
      requireBranch(user, dto.branch),
      user.id,
    );
  }

  /**
   * GET /sales?branch=<id>&from=2026-12-01&to=2026-12-31&customer=ahmed
   * &includeVoid=true&fbrStatus=failed
   */
  @Get()
  @RequirePermissions('sale.read')
  findAll(
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('customer') customer?: string,
    @Query('includeVoid') includeVoid?: string,
    @Query('fbrStatus') fbrStatus?: string,
  ) {
    return this.saleService.findAll({
      branch: resolveBranch(user, branch),
      from,
      to,
      customer,
      includeVoid,
      fbrStatus,
    });
  }

  /** GET /sales/summary?from=2026-12-28&to=2026-12-28 (overall + per branch) */
  @Get('summary')
  @RequirePermissions('sale.summary')
  summary(
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.saleService.summary({
      branch: resolveBranch(user, branch),
      from,
      to,
    });
  }

  @Get(':id')
  @RequirePermissions('sale.read')
  findOne(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.saleService.findOne(id, { branch: resolveBranch(user) });
  }

  /** GET /sales/:id/invoice returns the bill as a PDF (?download=true to save). */
  @Get(':id/invoice')
  @RequirePermissions('sale.read')
  async invoice(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Query('download') download?: string,
  ) {
    const sale = await this.saleService.findOne(id, {
      branch: resolveBranch(user),
    });
    const pdf = await this.invoiceService.render(sale);
    return new StreamableFile(pdf, {
      type: 'application/pdf',
      disposition: `${download === 'true' ? 'attachment' : 'inline'}; filename="${sale.saleNo}.pdf"`,
    });
  }

  @Patch(':id')
  @RequirePermissions('sale.update')
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateSaleDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.saleService.update(id, dto, { branch: resolveBranch(user) });
  }

  /**
   * Voids the sale (it is kept, marked void): stock returns, it leaves all
   * totals, and FBR gets a credit note if it had the invoice. ?reason=
   */
  @Delete(':id')
  @RequirePermissions('sale.delete')
  void(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Query('reason') reason?: string,
  ) {
    return this.saleService.void(
      id,
      { branch: resolveBranch(user) },
      user.id,
      reason,
    );
  }
}
