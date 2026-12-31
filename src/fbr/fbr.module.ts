import { Controller, Get, Module, Param, Post, Query } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Sale, SaleSchema } from '../sale/schemas/sale.schema';
import { FbrService } from './fbr.service';
import { BranchesModule } from '../branches/branches.module';
import { CurrentUser, RequirePermissions } from '../auth/decorators';
import type { AuthUser } from '../auth/auth.types';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { resolveBranch } from '../common/branch-scope';

@Controller('fbr')
class FbrController {
  constructor(private readonly fbr: FbrService) {}

  /** Counts of reported / pending / failed invoices, and what needs attention. */
  @Get('status')
  @RequirePermissions('fbr.manage')
  status(@CurrentUser() user: AuthUser, @Query('branch') branch?: string) {
    return this.fbr.status(resolveBranch(user, branch));
  }

  /** Sends one sale (and its credit note, if any) to FBR again now. */
  @Post('sales/:id/retry')
  @RequirePermissions('sale.create')
  async retryOne(@Param('id', ParseObjectIdPipe) id: string) {
    await this.fbr.report(id, 'fbr');
    const sale = await this.fbr.report(id, 'fbrCredit');
    return {
      saleNo: sale.saleNo,
      fbr: sale.fbr,
      fbrCredit: sale.fbrCredit ?? null,
    };
  }

  /** Re-sends everything pending/failed (also runs by itself every 5 minutes). */
  @Post('retry-all')
  @RequirePermissions('fbr.manage')
  retryAll() {
    return this.fbr.retryAll();
  }
}

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Sale.name, schema: SaleSchema }]),
    BranchesModule,
  ],
  controllers: [FbrController],
  providers: [FbrService],
  exports: [FbrService],
})
export class FbrModule {}
