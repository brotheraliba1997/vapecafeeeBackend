import {
  Body,
  Controller,
  Get,
  Module,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PaymentMethod, PaymentMethodSchema } from './payment-method.schema';
import {
  CreatePaymentMethodDto,
  PaymentMethodsService,
  UpdatePaymentMethodDto,
} from './payment-methods.service';
import { RequirePermissions } from '../auth/decorators';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';

@Controller('payment-methods')
class PaymentMethodsController {
  constructor(private readonly methods: PaymentMethodsService) {}

  @Post()
  @RequirePermissions('payment.manage')
  create(@Body() dto: CreatePaymentMethodDto) {
    return this.methods.create(dto);
  }

  /** Any logged-in user (the POS needs the list). ?active=true */
  @Get()
  findAll(@Query('active') active?: string) {
    return this.methods.findAll(active);
  }

  @Patch(':id')
  @RequirePermissions('payment.manage')
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdatePaymentMethodDto,
  ) {
    return this.methods.update(id, dto);
  }
}

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PaymentMethod.name, schema: PaymentMethodSchema },
    ]),
  ],
  controllers: [PaymentMethodsController],
  providers: [PaymentMethodsService],
  exports: [PaymentMethodsService],
})
export class PaymentMethodsModule {}
