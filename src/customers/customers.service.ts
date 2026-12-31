import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter, Types } from 'mongoose';
import {
  Customer,
  CustomerDocument,
  CustomerPayment,
} from './customer.schemas';
import {
  CreateCustomerDto,
  ReceivePaymentDto,
  UpdateCustomerDto,
} from './customer.dto';
import { Sale } from '../sale/schemas/sale.schema';
import { PaymentKind } from '../payment-methods/payment-method.schema';
import { PaymentMethodsService } from '../payment-methods/payment-methods.service';
import { BranchesService } from '../branches/branches.service';
import { CounterService } from '../common/counter.service';
import { escapeRegex } from '../common/escape-regex';
import { dateRangeFilter } from '../common/date-range';
import { round2 } from '../common/build-line-items';

@Injectable()
export class CustomersService {
  constructor(
    @InjectModel(Customer.name) private readonly customerModel: Model<Customer>,
    @InjectModel(CustomerPayment.name)
    private readonly paymentModel: Model<CustomerPayment>,
    @InjectModel(Sale.name) private readonly saleModel: Model<Sale>,
    private readonly methods: PaymentMethodsService,
    private readonly branches: BranchesService,
    private readonly counter: CounterService,
  ) {}

  create(dto: CreateCustomerDto) {
    return this.customerModel.create(dto);
  }

  /** Customers with their udhaar balance. ?search=&withBalance=true (only those who owe). */
  async findAll(query: { search?: string; withBalance?: string }) {
    const filter: QueryFilter<Customer> = {};
    if (query.search) {
      const rx = new RegExp(escapeRegex(query.search), 'i');
      filter.$or = [{ name: rx }, { phone: rx }, { cnic: rx }];
    }
    const customers = await this.customerModel
      .find(filter)
      .sort({ name: 1 })
      .exec();
    const balances = await this.balances(customers.map((c) => c._id));
    const rows = customers.map((c) => ({
      ...c.toObject(),
      balance: balances.get(String(c._id)) ?? 0,
    }));
    return query.withBalance === 'true'
      ? rows.filter((r) => r.balance > 0)
      : rows;
  }

  async findOne(id: string) {
    const c = await this.customerModel.findById(id).exec();
    if (!c) throw new NotFoundException(`Customer ${id} not found`);
    return c;
  }

  async findOneWithBalance(id: string) {
    const c = await this.findOne(id);
    return { ...c.toObject(), balance: await this.balanceOf(c._id) };
  }

  async update(id: string, dto: UpdateCustomerDto) {
    const c = await this.customerModel
      .findByIdAndUpdate(id, dto, { new: true, runValidators: true })
      .exec();
    if (!c) throw new NotFoundException(`Customer ${id} not found`);
    return this.findOneWithBalance(id);
  }

  /**
   * Called before a sale. Credit (udhaar) sales need an active customer and
   * must stay within the customer's credit limit.
   */
  async checkForSale(
    customerId: string | undefined,
    kind: PaymentKind,
    amount: number,
  ): Promise<CustomerDocument | null> {
    if (!customerId) {
      if (kind === PaymentKind.Credit) {
        throw new BadRequestException(
          'Choose a customer for an udhaar (credit) sale',
        );
      }
      return null;
    }
    const c = await this.findOne(customerId);
    if (!c.isActive)
      throw new BadRequestException(`Customer "${c.name}" is inactive`);
    if (kind === PaymentKind.Credit && c.creditLimit != null) {
      const balance = await this.balanceOf(c._id);
      if (balance + amount > c.creditLimit) {
        throw new BadRequestException(
          `Credit limit exceeded for "${c.name}": owes ${balance}, limit ${c.creditLimit}, this bill ${amount}`,
        );
      }
    }
    return c;
  }

  /** Records money received against udhaar. */
  async receivePayment(
    customerId: string,
    dto: ReceivePaymentDto,
    branch: string,
    userId: string,
  ) {
    const c = await this.findOne(customerId);
    await this.branches.findActiveOrFail(branch);
    const method = await this.methods.resolveForSale(dto.paymentMethod);
    if (method.kind === PaymentKind.Credit) {
      throw new BadRequestException(
        'Use a real payment method (cash, card...) to receive money',
      );
    }
    const balance = await this.balanceOf(c._id);
    if (dto.amount > balance) {
      throw new BadRequestException(`"${c.name}" only owes ${balance}`);
    }
    const p = await this.paymentModel.create({
      receiptNo: await this.counter.next('RCV'),
      customer: c._id,
      branch,
      amount: dto.amount,
      paymentMethod: method._id,
      paymentMethodName: method.name,
      paymentKind: method.kind,
      reference: dto.reference,
      date: dto.date ? new Date(dto.date) : new Date(),
      note: dto.note,
      createdBy: userId,
    });
    return { payment: p, balance: await this.balanceOf(c._id) };
  }

  /** Deletes a payment entered by mistake (the customer owes it again). */
  async removePayment(paymentId: string, branch?: string): Promise<void> {
    const p = await this.paymentModel.findById(paymentId).exec();
    if (!p || (branch && String(p.branch) !== branch)) {
      throw new NotFoundException(`Payment ${paymentId} not found`);
    }
    await p.deleteOne();
  }

  /**
   * Customer khata: udhaar sales (+) and payments (−) in date order with a
   * running balance.
   */
  async ledger(customerId: string, query: { from?: string; to?: string }) {
    const c = await this.findOne(customerId);
    const range = dateRangeFilter(query);
    const [sales, payments] = await Promise.all([
      this.saleModel
        .find({
          customer: c._id,
          paymentKind: PaymentKind.Credit,
          isVoid: { $ne: true },
          ...range,
        })
        .select('saleNo date total branch')
        .populate('branch', 'name')
        .exec(),
      this.paymentModel
        .find({ customer: c._id, ...range })
        .populate('branch', 'name')
        .exec(),
    ]);
    let opening = 0;
    if (query.from) {
      const before = { $lt: new Date(query.from) };
      opening = await this.balanceOf(c._id, before);
    }
    const lines = [
      ...sales.map((s) => ({
        date: s.date,
        ref: s.saleNo,
        type: 'sale' as const,
        branch: s.branch,
        description: 'Udhaar sale',
        debit: s.total,
        credit: 0,
      })),
      ...payments.map((p) => ({
        date: p.date,
        ref: p.receiptNo,
        type: 'payment' as const,
        branch: p.branch,
        description: `Payment (${p.paymentMethodName})${p.reference ? ' ' + p.reference : ''}`,
        debit: 0,
        credit: p.amount,
      })),
    ].sort((a, b) => a.date.getTime() - b.date.getTime());
    let balance = opening;
    const withBalance = lines.map((l) => {
      balance = round2(balance + l.debit - l.credit);
      return { ...l, balance };
    });
    return {
      customer: {
        _id: c._id,
        name: c.name,
        phone: c.phone,
        creditLimit: c.creditLimit,
      },
      openingBalance: opening,
      closingBalance: balance,
      lines: withBalance,
    };
  }

  /** Payments received in a branch on a day, by method (for day closing). */
  paymentsBetween(branch: string, start: Date, end: Date) {
    return this.paymentModel
      .find({ branch, date: { $gte: start, $lte: end } })
      .exec();
  }

  async balanceOf(
    customer: Types.ObjectId,
    dateCond?: Record<string, Date>,
  ): Promise<number> {
    const map = await this.balances([customer], dateCond);
    return map.get(String(customer)) ?? 0;
  }

  /** Udhaar balance per customer = credit sales − payments. */
  private async balances(
    ids: Types.ObjectId[],
    dateCond?: Record<string, Date>,
  ): Promise<Map<string, number>> {
    const date = dateCond ? { date: dateCond } : {};
    const [sales, paid] = await Promise.all([
      this.saleModel
        .aggregate<{ _id: Types.ObjectId; total: number }>([
          {
            $match: {
              customer: { $in: ids },
              paymentKind: PaymentKind.Credit,
              isVoid: { $ne: true },
              ...date,
            },
          },
          { $group: { _id: '$customer', total: { $sum: '$total' } } },
        ])
        .exec(),
      this.paymentModel
        .aggregate<{ _id: Types.ObjectId; total: number }>([
          { $match: { customer: { $in: ids }, ...date } },
          { $group: { _id: '$customer', total: { $sum: '$amount' } } },
        ])
        .exec(),
    ]);
    const map = new Map<string, number>();
    for (const s of sales) map.set(String(s._id), s.total);
    for (const p of paid) {
      map.set(String(p._id), round2((map.get(String(p._id)) ?? 0) - p.total));
    }
    for (const [k, v] of map) map.set(k, round2(v));
    return map;
  }
}
