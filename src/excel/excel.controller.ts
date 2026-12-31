import {
  BadRequestException,
  Controller,
  Get,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ExcelService } from './excel.service';
import { CurrentUser, RequirePermissions } from '../auth/decorators';
import type { AuthUser } from '../auth/auth.types';
import { requireBranch, resolveBranch } from '../common/branch-scope';

/** Max upload size for .xlsx imports. */
const upload = FileInterceptor('file', {
  limits: { fileSize: 5 * 1024 * 1024 },
});

@Controller('excel')
export class ExcelController {
  constructor(private readonly excel: ExcelService) {}

  // ----- Product import -----

  /**
   * Blank template, or ?withProducts=true for every current product
   * (edit prices and upload back to update them in bulk).
   */
  @Get('products/template')
  @RequirePermissions('inventory.read')
  productTemplate(@Query('withProducts') withProducts?: string) {
    return this.excel.productTemplate(withProducts === 'true');
  }

  /**
   * multipart/form-data with field "file" (.xlsx).
   * ?branch=<id> for opening stock of new products. ?dryRun=true to only check.
   */
  @Post('products/import')
  @RequirePermissions('inventory.create', 'inventory.update')
  @UseInterceptors(upload)
  importProducts(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
    @Query('dryRun') dryRun?: string,
  ) {
    return this.excel.importProducts(
      file,
      resolveBranch(user, branch),
      dryRun === 'true',
    );
  }

  // ----- Serial numbers -----

  /** Download, scan one serial per row, upload to /excel/machines/import. */
  @Get('machines/template')
  @RequirePermissions('inventory.read')
  serialTemplate() {
    return this.excel.serialTemplate();
  }

  /** multipart/form-data "file" (.xlsx). ?branch=<id>&dryRun=true to only check. */
  @Post('machines/import')
  @RequirePermissions('inventory.create')
  @UseInterceptors(upload)
  importSerials(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
    @Query('dryRun') dryRun?: string,
  ) {
    return this.excel.importSerials(
      file,
      requireBranch(user, branch),
      user.id,
      dryRun === 'true',
    );
  }

  // ----- Stock count -----

  /** Download, fill in "Counted Qty", upload to /excel/stock-count/import. */
  @Get('stock-count/sheet')
  @RequirePermissions('stock.count')
  stockCountSheet(
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
  ) {
    return this.excel.stockCountSheet(requireBranch(user, branch));
  }

  @Post('stock-count/import')
  @RequirePermissions('stock.count')
  @UseInterceptors(upload)
  importStockCount(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
    @Query('note') note?: string,
  ) {
    return this.excel.importStockCount(
      file,
      requireBranch(user, branch),
      user.id,
      note,
    );
  }

  // ----- Exports -----

  /** GET /excel/export/stock?branch=<id> */
  @Get('export/stock')
  @RequirePermissions('inventory.read')
  exportStock(@CurrentUser() user: AuthUser, @Query('branch') branch?: string) {
    return this.excel.exportStock(resolveBranch(user, branch));
  }

  /** GET /excel/export/sales?from=2026-12-01&to=2026-12-31&branch=<id> */
  @Get('export/sales')
  @RequirePermissions('sale.read')
  exportSales(
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.excel.exportSales({
      branch: resolveBranch(user, branch),
      from,
      to,
    });
  }

  /** GET /excel/export/payroll?month=2026-12&branch=<id> */
  @Get('export/payroll')
  @RequirePermissions('payroll.read')
  exportPayroll(
    @CurrentUser() user: AuthUser,
    @Query('month') month?: string,
    @Query('branch') branch?: string,
  ) {
    if (!month || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      throw new BadRequestException('"month" is required, like 2026-12');
    }
    return this.excel.exportPayroll(month, resolveBranch(user, branch));
  }

  /** GET /excel/export/profit-loss?from=2026-12-01&to=2026-12-31&branch=<id> */
  @Get('export/profit-loss')
  @RequirePermissions('finance.report')
  exportProfitLoss(
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.excel.exportProfitLoss({
      branch: resolveBranch(user, branch),
      from,
      to,
    });
  }
}
