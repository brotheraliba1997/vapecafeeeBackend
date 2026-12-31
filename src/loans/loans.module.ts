import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Loan, LoanSchema } from './schemas/loan.schema';
import { LoansService } from './loans.service';
import { LoansController } from './loans.controller';
import { EmployeesModule } from '../employees/employees.module';
import { CounterModule } from '../common/counter.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Loan.name, schema: LoanSchema }]),
    EmployeesModule,
    CounterModule,
  ],
  controllers: [LoansController],
  providers: [LoansService],
  exports: [LoansService],
})
export class LoansModule {}
