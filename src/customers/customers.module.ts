import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Module,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  Customer,
  CustomerPayment,
  CustomerPaymentSchema,
  CustomerSchema,
} from './customer.schemas';
import {
  CreateCustomerDto,
  ReceivePaymentDto,
  UpdateCustomerDto,
} from './customer.dto';
import { CustomersService } from './customers.service';
import { Sale, SaleSchema } from '../sale/schemas/sale.schema';
import { PaymentMethodsModule } from '../payment-methods/payment-methods.module';
import { BranchesModule } from '../branches/branches.module';
import { CounterModule } from '../common/counter.service';
import { CurrentUser, RequirePermissions } from '../auth/decorators';
import type { AuthUser } from '../auth/auth.types';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { requireBranch, resolveBranch } from '../common/branch-scope';

@Controller('customers')
class CustomersController {
  constructor(private readonly customers: CustomersService) {}

  @Post()
  @RequirePermissions('customer.manage')
  create(@Body() dto: CreateCustomerDto) {
    return this.customers.create(dto);
  }

  /** GET /customers?search=ali&withBalance=true */
  @Get()
  @RequirePermissions('customer.read')
  findAll(
    @Query('search') search?: string,
    @Query('withBalance') withBalance?: string,
  ) {
    return this.customers.findAll({ search, withBalance });
  }

  @Get(':id')
  @RequirePermissions('customer.read')
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.customers.findOneWithBalance(id);
  }

  @Patch(':id')
  @RequirePermissions('customer.manage')
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateCustomerDto,
  ) {
    return this.customers.update(id, dto);
  }

  /** Customer khata with running balance. ?from=&to= */
  @Get(':id/ledger')
  @RequirePermissions('customer.read')
  ledger(
    @Param('id', ParseObjectIdPipe) id: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.customers.ledger(id, { from, to });
  }

  /** Receive udhaar money. Body: { amount, paymentMethod?, reference?, branch? } */
  @Post(':id/payments')
  @RequirePermissions('customer.collect')
  receive(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: ReceivePaymentDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.customers.receivePayment(
      id,
      dto,
      requireBranch(user, dto.branch),
      user.id,
    );
  }

  @Delete('payments/:paymentId')
  @HttpCode(204)
  @RequirePermissions('customer.manage')
  removePayment(
    @Param('paymentId', ParseObjectIdPipe) paymentId: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.customers.removePayment(paymentId, resolveBranch(user));
  }
}

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Customer.name, schema: CustomerSchema },
      { name: CustomerPayment.name, schema: CustomerPaymentSchema },
      { name: Sale.name, schema: SaleSchema },
    ]),
    PaymentMethodsModule,
    BranchesModule,
    CounterModule,
  ],
  controllers: [CustomersController],
  providers: [CustomersService],
  exports: [CustomersService],
})
export class CustomersModule {}
