import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Sale, SaleSchema } from './schemas/sale.schema';
import { SaleService } from './sale.service';
import { SaleController } from './sale.controller';
import { InvoiceService } from './invoice.service';
import { InventoryModule } from '../inventory/inventory.module';
import { BranchesModule } from '../branches/branches.module';
import { CounterModule } from '../common/counter.service';
import { OffersModule } from '../offers/offers.module';
import { PaymentMethodsModule } from '../payment-methods/payment-methods.module';
import { CustomersModule } from '../customers/customers.module';
import { FbrModule } from '../fbr/fbr.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Sale.name, schema: SaleSchema }]),
    InventoryModule,
    BranchesModule,
    CounterModule,
    OffersModule,
    PaymentMethodsModule,
    CustomersModule,
    FbrModule,
  ],
  controllers: [SaleController],
  providers: [SaleService, InvoiceService],
  exports: [SaleService],
})
export class SaleModule {}
