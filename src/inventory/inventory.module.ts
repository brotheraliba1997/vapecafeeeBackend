import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Product, ProductSchema } from './schemas/product.schema';
import { Stock, StockSchema } from './schemas/stock.schema';
import { InventoryService } from './inventory.service';
import { InventoryController } from './inventory.controller';
import { SerialUnit, SerialUnitSchema } from './schemas/serial.schema';
import { SerialsService } from './serials.service';
import { SerialsController } from './serials.controller';
import { CategoriesModule } from '../categories/categories.module';
import { BranchesModule } from '../branches/branches.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Product.name, schema: ProductSchema },
      { name: Stock.name, schema: StockSchema },
      { name: SerialUnit.name, schema: SerialUnitSchema },
    ]),
    CategoriesModule,
    BranchesModule,
  ],
  controllers: [InventoryController, SerialsController],
  providers: [InventoryService, SerialsService],
  exports: [InventoryService, SerialsService],
})
export class InventoryModule {}
