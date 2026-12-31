import { Module } from '@nestjs/common';
import { ExcelService } from './excel.service';
import { ExcelController } from './excel.controller';
import { InventoryModule } from '../inventory/inventory.module';
import { CategoriesModule } from '../categories/categories.module';
import { BranchesModule } from '../branches/branches.module';
import { StockModule } from '../stock/stock.module';
import { SaleModule } from '../sale/sale.module';
import { PayrollModule } from '../payroll/payroll.module';
import { FinanceModule } from '../finance/finance.module';

@Module({
  imports: [
    InventoryModule,
    CategoriesModule,
    BranchesModule,
    StockModule,
    SaleModule,
    PayrollModule,
    FinanceModule,
  ],
  controllers: [ExcelController],
  providers: [ExcelService],
})
export class ExcelModule {}
