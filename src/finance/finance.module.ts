import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  Bill,
  BillSchema,
  FinanceCategory,
  FinanceCategorySchema,
  RecurringExpense,
  RecurringExpenseSchema,
  Transaction,
  TransactionSchema,
} from './schemas/finance.schemas';
import { Sale, SaleSchema } from '../sale/schemas/sale.schema';
import { Payslip, PayslipSchema } from '../payroll/schemas/payslip.schema';
import { FinanceService } from './finance.service';
import { RecurringService } from './recurring.service';
import { BillsService } from './bills.service';
import { FinanceController } from './finance.controller';
import { BranchesModule } from '../branches/branches.module';
import { CounterModule } from '../common/counter.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: FinanceCategory.name, schema: FinanceCategorySchema },
      { name: Transaction.name, schema: TransactionSchema },
      { name: RecurringExpense.name, schema: RecurringExpenseSchema },
      { name: Bill.name, schema: BillSchema },
      // Read-only, for the profit & loss report.
      { name: Sale.name, schema: SaleSchema },
      { name: Payslip.name, schema: PayslipSchema },
    ]),
    BranchesModule,
    CounterModule,
  ],
  controllers: [FinanceController],
  providers: [FinanceService, RecurringService, BillsService],
  exports: [FinanceService],
})
export class FinanceModule {}
