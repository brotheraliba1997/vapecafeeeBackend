import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  HttpCode,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import {
  InjectModel,
  MongooseModule,
  Prop,
  Schema,
  SchemaFactory,
} from '@nestjs/mongoose';
import { Model, Schema as MongooseSchema, Types } from 'mongoose';
import {
  IsDateString,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { Sale, SaleSchema } from '../sale/schemas/sale.schema';
import {
  CustomerPayment,
  CustomerPaymentSchema,
} from '../customers/customer.schemas';
import {
  PaymentMethod as FinancePaymentMethod,
  Transaction,
  TransactionSchema,
  TxnType,
} from '../finance/schemas/finance.schemas';
import { PaymentKind } from '../payment-methods/payment-method.schema';
import { BranchesModule } from '../branches/branches.module';
import { BranchesService } from '../branches/branches.service';
import { CurrentUser, RequirePermissions } from '../auth/decorators';
import type { AuthUser } from '../auth/auth.types';
import { requireBranch, resolveBranch } from '../common/branch-scope';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { round2 } from '../common/build-line-items';

/** Pakistan time is UTC+5 all year (no daylight saving). */
const PKT_OFFSET_MS = 5 * 60 * 60 * 1000;

/** UTC instants for the start and end of a business day in Pakistan. */
function pktDay(date: string): { start: Date; end: Date } {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new BadRequestException('"date" must be YYYY-MM-DD');
  }
  const midnightUtc = new Date(`${date}T00:00:00.000Z`).getTime();
  return {
    start: new Date(midnightUtc - PKT_OFFSET_MS),
    end: new Date(midnightUtc - PKT_OFFSET_MS + 24 * 60 * 60 * 1000 - 1),
  };
}

// ---------- Schema ----------

@Schema({ _id: false })
class MethodTotal {
  @Prop() method: string;
  @Prop() kind: string;
  @Prop() count: number;
  @Prop() amount: number;
}

@Schema({ timestamps: true })
export class DayClosing {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Branch', required: true })
  branch: Types.ObjectId;

  /** YYYY-MM-DD (Pakistan time). */
  @Prop({ required: true })
  date: string;

  @Prop({ type: [SchemaFactory.createForClass(MethodTotal)], default: [] })
  salesByMethod: MethodTotal[];

  @Prop({ type: [SchemaFactory.createForClass(MethodTotal)], default: [] })
  receiptsByMethod: MethodTotal[];

  @Prop() salesCount: number;
  @Prop() salesTotal: number;
  /** Udhaar given today (no money came in). */
  @Prop() creditSales: number;
  @Prop() voidedCount: number;

  /** Cash in the drawer when the day started. */
  @Prop() openingCash: number;
  @Prop() cashSales: number;
  /** Udhaar collected in cash. */
  @Prop() cashReceipts: number;
  /** Expenses paid in cash from the drawer. */
  @Prop() cashExpenses: number;
  /** Other income received in cash. */
  @Prop() cashIncome: number;
  /** opening + cash sales + cash receipts + cash income − cash expenses */
  @Prop() expectedCash: number;

  /** Physically counted at closing. */
  @Prop() countedCash: number;
  /** counted − expected: negative = short, positive = over. */
  @Prop() difference: number;
  /** Cash taken out (to bank / owner) at closing. */
  @Prop({ default: 0 }) cashRemoved: number;
  /** Left in the drawer for tomorrow = counted − removed. */
  @Prop() closingFloat: number;

  @Prop({ trim: true }) note?: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  closedBy?: Types.ObjectId;
}

const DayClosingSchema = SchemaFactory.createForClass(DayClosing);
DayClosingSchema.index({ branch: 1, date: 1 }, { unique: true });

class CloseDayDto {
  @IsOptional()
  @IsMongoId()
  branch?: string;

  /** YYYY-MM-DD; defaults to today (Pakistan time). */
  @IsOptional()
  @IsDateString()
  date?: string;

  @IsNumber()
  @Min(0)
  countedCash: number;

  /** Cash taken out of the drawer at closing (bank deposit / owner). */
  @IsOptional()
  @IsNumber()
  @Min(0)
  cashRemoved?: number;

  /** Overrides the opening cash (defaults to the last closing's float). */
  @IsOptional()
  @IsNumber()
  @Min(0)
  openingCash?: number;

  @IsOptional()
  @IsString()
  note?: string;
}

// ---------- Service ----------

@Injectable()
class DayClosingService {
  constructor(
    @InjectModel(DayClosing.name)
    private readonly closingModel: Model<DayClosing>,
    @InjectModel(Sale.name) private readonly saleModel: Model<Sale>,
    @InjectModel(CustomerPayment.name)
    private readonly paymentModel: Model<CustomerPayment>,
    @InjectModel(Transaction.name)
    private readonly txnModel: Model<Transaction>,
    private readonly branches: BranchesService,
  ) {}

  /** Live figures for a branch and day (nothing is saved). */
  async report(branch: string, date: string, openingOverride?: number) {
    await this.branches.findOne(branch);
    const { start, end } = pktDay(date);
    const b = new Types.ObjectId(branch);
    const inDay = { $gte: start, $lte: end };

    const [sales, voided, receipts, cashTxns, previous] = await Promise.all([
      this.saleModel
        .aggregate<{
          _id: { m: string; k: string };
          count: number;
          amount: number;
        }>([
          { $match: { branch: b, date: inDay, isVoid: { $ne: true } } },
          {
            $group: {
              _id: {
                m: { $ifNull: ['$paymentMethodName', 'Cash'] },
                k: { $ifNull: ['$paymentKind', 'cash'] },
              },
              count: { $sum: 1 },
              amount: { $sum: '$total' },
            },
          },
        ])
        .exec(),
      this.saleModel
        .countDocuments({ branch: b, date: inDay, isVoid: true })
        .exec(),
      this.paymentModel
        .aggregate<{
          _id: { m: string; k: string };
          count: number;
          amount: number;
        }>([
          { $match: { branch: b, date: inDay } },
          {
            $group: {
              _id: { m: '$paymentMethodName', k: '$paymentKind' },
              count: { $sum: 1 },
              amount: { $sum: '$amount' },
            },
          },
        ])
        .exec(),
      // Expense/income dates are calendar days stored as UTC midnight.
      this.txnModel
        .aggregate<{ _id: TxnType; total: number }>([
          {
            $match: {
              branch: b,
              paymentMethod: FinancePaymentMethod.Cash,
              date: {
                $gte: new Date(`${date}T00:00:00.000Z`),
                $lte: new Date(`${date}T23:59:59.999Z`),
              },
            },
          },
          { $group: { _id: '$type', total: { $sum: '$amount' } } },
        ])
        .exec(),
      this.closingModel
        .findOne({ branch: b, date: { $lt: date } })
        .sort({ date: -1 })
        .exec(),
    ]);

    const toRows = (rows: typeof sales) =>
      rows
        .map((r) => ({
          method: r._id.m,
          kind: r._id.k,
          count: r.count,
          amount: round2(r.amount),
        }))
        .sort((a, b2) => b2.amount - a.amount);
    const salesByMethod = toRows(sales);
    const receiptsByMethod = toRows(receipts);
    const sumKind = (rows: typeof salesByMethod, kind: string) =>
      round2(
        rows.filter((r) => r.kind === kind).reduce((s, r) => s + r.amount, 0),
      );

    const openingCash = round2(openingOverride ?? previous?.closingFloat ?? 0);
    const cashSales = sumKind(salesByMethod, PaymentKind.Cash);
    const cashReceipts = sumKind(receiptsByMethod, PaymentKind.Cash);
    const cashExpenses = round2(
      cashTxns.find((t) => t._id === TxnType.Expense)?.total ?? 0,
    );
    const cashIncome = round2(
      cashTxns.find((t) => t._id === TxnType.Income)?.total ?? 0,
    );

    return {
      branch,
      date,
      salesCount: salesByMethod.reduce((s, r) => s + r.count, 0),
      salesTotal: round2(salesByMethod.reduce((s, r) => s + r.amount, 0)),
      creditSales: sumKind(salesByMethod, PaymentKind.Credit),
      voidedCount: voided,
      salesByMethod,
      receiptsByMethod,
      openingCash,
      cashSales,
      cashReceipts,
      cashIncome,
      cashExpenses,
      expectedCash: round2(
        openingCash + cashSales + cashReceipts + cashIncome - cashExpenses,
      ),
      alreadyClosed: !!(await this.closingModel
        .exists({ branch: b, date })
        .exec()),
    };
  }

  async close(dto: CloseDayDto, branch: string, userId: string) {
    const date = dto.date?.slice(0, 10) ?? todayPkt();
    const r = await this.report(branch, date, dto.openingCash);
    if (r.alreadyClosed) {
      throw new ConflictException(
        `${date} is already closed for this branch; reopen it first`,
      );
    }
    const removed = dto.cashRemoved ?? 0;
    if (removed > dto.countedCash) {
      throw new BadRequestException(
        'Cash removed cannot exceed the counted cash',
      );
    }
    const { alreadyClosed: _a, branch: _b, ...figures } = r;
    void _a;
    void _b;
    return this.closingModel.create({
      ...figures,
      branch,
      countedCash: dto.countedCash,
      difference: round2(dto.countedCash - r.expectedCash),
      cashRemoved: removed,
      closingFloat: round2(dto.countedCash - removed),
      note: dto.note,
      closedBy: userId,
    });
  }

  list(branch: string | undefined, from?: string, to?: string) {
    const filter: Record<string, unknown> = {};
    if (branch) filter.branch = branch;
    if (from || to) {
      filter.date = {
        ...(from ? { $gte: from } : {}),
        ...(to ? { $lte: to } : {}),
      };
    }
    return this.closingModel
      .find(filter)
      .populate('branch', 'name code')
      .populate('closedBy', 'name')
      .sort({ date: -1 })
      .exec();
  }

  /** Reopens a day (deletes its closing) so it can be closed again. */
  async reopen(id: string, branch?: string) {
    const c = await this.closingModel.findById(id).exec();
    if (!c || (branch && String(c.branch) !== branch)) {
      throw new NotFoundException(`Closing ${id} not found`);
    }
    await c.deleteOne();
  }
}

function todayPkt(): string {
  return new Date(Date.now() + PKT_OFFSET_MS).toISOString().slice(0, 10);
}

// ---------- Controller ----------

@Controller('day-closing')
class DayClosingController {
  constructor(private readonly closing: DayClosingService) {}

  /** Live drawer figures: GET /day-closing/report?branch=<id>&date=2026-12-28 */
  @Get('report')
  @RequirePermissions('closing.read')
  report(
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
    @Query('date') date?: string,
  ) {
    return this.closing.report(requireBranch(user, branch), date ?? todayPkt());
  }

  /** Body: { branch?, date?, countedCash, cashRemoved?, openingCash?, note? } */
  @Post()
  @RequirePermissions('closing.manage')
  close(@Body() dto: CloseDayDto, @CurrentUser() user: AuthUser) {
    return this.closing.close(dto, requireBranch(user, dto.branch), user.id);
  }

  /** GET /day-closing?branch=<id>&from=2026-12-01&to=2026-12-31 */
  @Get()
  @RequirePermissions('closing.read')
  list(
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.closing.list(resolveBranch(user, branch), from, to);
  }

  @Delete(':id')
  @HttpCode(204)
  @RequirePermissions('closing.manage')
  reopen(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.closing.reopen(id, resolveBranch(user));
  }
}

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: DayClosing.name, schema: DayClosingSchema },
      { name: Sale.name, schema: SaleSchema },
      { name: CustomerPayment.name, schema: CustomerPaymentSchema },
      { name: Transaction.name, schema: TransactionSchema },
    ]),
    BranchesModule,
  ],
  controllers: [DayClosingController],
  providers: [DayClosingService],
})
export class DayClosingModule {}
