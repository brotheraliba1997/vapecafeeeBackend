import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter, Types } from 'mongoose';
import {
  Bill,
  BillDocument,
  BillStatus,
  BillType,
  PaymentMethod,
  TxnSource,
  TxnType,
} from './schemas/finance.schemas';
import { CreateBillDto, PayBillDto, UpdateBillDto } from './dto/finance.dto';
import { FinanceService, Scope } from './finance.service';
import { BranchesService } from '../branches/branches.service';
import { CounterService } from '../common/counter.service';
import { parseDay } from '../common/dates';

/** Expense category each bill type is booked under. */
const CATEGORY_FOR: Record<BillType, string> = {
  [BillType.Electricity]: 'Electricity',
  [BillType.Gas]: 'Gas',
  [BillType.Water]: 'Water',
  [BillType.Internet]: 'Internet',
  [BillType.Phone]: 'Phone',
  [BillType.Rent]: 'Rent',
  [BillType.Other]: 'Miscellaneous',
};

@Injectable()
export class BillsService {
  constructor(
    @InjectModel(Bill.name) private readonly billModel: Model<Bill>,
    private readonly finance: FinanceService,
    private readonly branches: BranchesService,
    private readonly counter: CounterService,
  ) {}

  /**
   * Records a bill. Postpaid bills start unpaid; a prepaid meter recharge is
   * paid on the spot, so its expense is booked immediately.
   */
  async create(dto: CreateBillDto, branch: string, userId: string) {
    await this.branches.findActiveOrFail(branch);
    if (dto.isPrepaid && dto.dueDate) {
      throw new BadRequestException('A prepaid recharge has no due date');
    }
    const bill = await this.billModel.create({
      ...dto,
      branch,
      dueDate: dto.dueDate ? parseDay(dto.dueDate, 'dueDate') : undefined,
      paidDate: undefined,
      paymentMethod: undefined,
      billNo: await this.counter.next('BIL'),
      createdBy: userId,
    });
    if (dto.isPrepaid) {
      await this.markPaid(bill, dto, userId);
    }
    return this.findOne(bill.id, {});
  }

  /**
   * GET /finance/bills?status=unpaid&overdue=true&type=electricity&branch=<id>&month=2026-12
   * overdue=true: unpaid bills whose due date has passed.
   * dueWithin=7: unpaid bills due in the next 7 days.
   */
  findAll(
    query: Scope & {
      status?: string;
      type?: string;
      month?: string;
      overdue?: string;
      dueWithin?: string;
    },
  ) {
    const filter: QueryFilter<Bill> = {};
    if (query.branch) filter.branch = query.branch;
    if (query.status) filter.status = query.status as BillStatus;
    if (query.type) filter.billType = query.type as BillType;
    if (query.month) filter.billingMonth = query.month;
    const today = startOfToday();
    if (query.overdue === 'true') {
      filter.status = BillStatus.Unpaid;
      filter.dueDate = { $lt: today };
    } else if (query.dueWithin) {
      const days = Number(query.dueWithin);
      if (!Number.isInteger(days) || days < 0) {
        throw new BadRequestException('"dueWithin" must be a number of days');
      }
      filter.status = BillStatus.Unpaid;
      filter.dueDate = {
        $gte: today,
        $lte: new Date(today.getTime() + days * 24 * 60 * 60 * 1000),
      };
    }
    return this.billModel
      .find(filter)
      .populate('branch', 'name code')
      .sort({ status: -1, dueDate: 1, createdAt: -1 })
      .exec();
  }

  private async getOwned(id: string, scope: Scope): Promise<BillDocument> {
    const b = await this.billModel.findById(id).exec();
    if (!b || (scope.branch && String(b.branch) !== scope.branch)) {
      throw new NotFoundException(`Bill ${id} not found`);
    }
    return b;
  }

  async findOne(id: string, scope: Scope): Promise<BillDocument> {
    const b = await this.getOwned(id, scope);
    await b.populate([
      { path: 'branch', select: 'name code' },
      { path: 'transaction', select: 'txnNo amount date' },
      { path: 'createdBy', select: 'name' },
    ]);
    return b;
  }

  async update(id: string, dto: UpdateBillDto, scope: Scope) {
    const b = await this.getOwned(id, scope);
    if (b.status === BillStatus.Paid) {
      throw new BadRequestException(
        'A paid bill cannot be edited; unpay it first',
      );
    }
    const { dueDate, ...rest } = dto;
    b.set(rest);
    if (dueDate !== undefined) b.dueDate = parseDay(dueDate, 'dueDate');
    await b.save();
    return this.findOne(id, scope);
  }

  /** Pays an unpaid bill and books it as an expense. */
  async pay(id: string, dto: PayBillDto, scope: Scope, userId: string) {
    const b = await this.getOwned(id, scope);
    if (b.status === BillStatus.Paid) {
      throw new BadRequestException('This bill is already paid');
    }
    await this.markPaid(b, dto, userId);
    return this.findOne(id, scope);
  }

  /** Reverses a payment: the bill is unpaid again and its expense removed. */
  async unpay(id: string, scope: Scope) {
    const b = await this.getOwned(id, scope);
    if (b.status !== BillStatus.Paid) {
      throw new BadRequestException('This bill is not paid');
    }
    if (b.transaction) await this.finance.deleteById(b.transaction);
    b.status = BillStatus.Unpaid;
    b.transaction = undefined;
    b.paidDate = undefined;
    b.paymentMethod = undefined;
    await b.save();
    return this.findOne(id, scope);
  }

  /** Deletes an unpaid bill (entered by mistake). */
  async remove(id: string, scope: Scope): Promise<void> {
    const b = await this.getOwned(id, scope);
    if (b.status === BillStatus.Paid) {
      throw new BadRequestException('Unpay the bill before deleting it');
    }
    await b.deleteOne();
  }

  private async markPaid(
    b: BillDocument,
    dto: { paymentMethod?: PaymentMethod; paidDate?: string; token?: string },
    userId: string,
  ) {
    const paidDate = dto.paidDate
      ? parseDay(dto.paidDate, 'paidDate')
      : new Date();
    const category = await this.finance.ensureExpenseCategory(
      CATEGORY_FOR[b.billType],
    );
    const label = [
      b.isPrepaid ? 'Prepaid recharge' : 'Bill',
      b.billNo,
      b.provider,
      b.billingMonth,
      b.units ? `${b.units} units` : undefined,
    ]
      .filter(Boolean)
      .join(' · ');
    const txn = await this.finance.record({
      type: TxnType.Expense,
      category: category._id,
      branch: b.branch,
      amount: b.amount,
      date: paidDate,
      paymentMethod: dto.paymentMethod ?? PaymentMethod.Cash,
      description: label,
      reference: b.accountNumber,
      source: TxnSource.Bill,
      bill: b._id,
      createdBy: new Types.ObjectId(userId),
    });
    b.status = BillStatus.Paid;
    b.paidDate = paidDate;
    b.paymentMethod = dto.paymentMethod ?? PaymentMethod.Cash;
    if (dto.token) b.token = dto.token;
    b.transaction = txn._id;
    await b.save();
  }
}

function startOfToday(): Date {
  const n = new Date();
  return new Date(
    Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate()),
  );
}
