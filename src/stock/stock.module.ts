import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  StockTransfer,
  StockTransferSchema,
} from './schemas/stock-transfer.schema';
import { StockCount, StockCountSchema } from './schemas/stock-count.schema';
import { StockService } from './stock.service';
import { StockController } from './stock.controller';
import { InventoryModule } from '../inventory/inventory.module';
import { BranchesModule } from '../branches/branches.module';
import { CounterModule } from '../common/counter.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: StockTransfer.name, schema: StockTransferSchema },
      { name: StockCount.name, schema: StockCountSchema },
    ]),
    InventoryModule,
    BranchesModule,
    CounterModule,
  ],
  controllers: [StockController],
  providers: [StockService],
  exports: [StockService],
})
export class StockModule {}
