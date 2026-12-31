import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { BranchesModule } from './branches/branches.module';
import { StockModule } from './stock/stock.module';
import { EmployeesModule } from './employees/employees.module';
import { LeavesModule } from './leaves/leaves.module';
import { LoansModule } from './loans/loans.module';
import { PayrollModule } from './payroll/payroll.module';
import { FinanceModule } from './finance/finance.module';
import { ExcelModule } from './excel/excel.module';
import { PartnersModule } from './partners/partners.module';
import { PaymentMethodsModule } from './payment-methods/payment-methods.module';
import { CustomersModule } from './customers/customers.module';
import { FbrModule } from './fbr/fbr.module';
import { DayClosingModule } from './day-closing/day-closing.module';
import { CategoriesModule } from './categories/categories.module';
import { OffersModule } from './offers/offers.module';
import { InventoryModule } from './inventory/inventory.module';
import { PurchaseModule } from './purchase/purchase.module';
import { SaleModule } from './sale/sale.module';
import { AttendanceModule } from './attendance/attendance.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.get<string>('MONGODB_URI', 'mongodb://127.0.0.1:27017'),
        // Overrides any database name in the URI, so the same cluster
        // connection string can be reused across projects.
        dbName: config.get<string>('MONGODB_DB_NAME', 'vafecafe'),
      }),
    }),
    AuthModule,
    BranchesModule,
    StockModule,
    EmployeesModule,
    LeavesModule,
    LoansModule,
    PayrollModule,
    FinanceModule,
    ExcelModule,
    PartnersModule,
    PaymentMethodsModule,
    CustomersModule,
    FbrModule,
    DayClosingModule,
    CategoriesModule,
    OffersModule,
    InventoryModule,
    PurchaseModule,
    SaleModule,
    AttendanceModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
