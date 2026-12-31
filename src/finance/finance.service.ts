import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter, Types } from 'mongoose';
import {
  FinanceCategory,
  FinanceCategoryDocument,
  PaymentMethod,
  Transaction,
  TransactionDocument,
  TxnSource,
  TxnType,
} from './schemas/finance.schemas';
import {
  CreateFinanceCategoryDto,
  CreateTransactionDto,
  UpdateFinanceCategoryDto,
  UpdateTransactionDto,
} from './dto/finance.dto';
import { BranchesService } from '../branches/branches.service';
import { CounterService } from '../common/counter.service';
import { dateRangeFilter } from '../common/date-range';
import { round2 } from '../common/build-line-items';
import { Sale } from '../sale/schemas/sale.schema';
import { Payslip, PayslipStatus } from '../payroll/schemas/payslip.schema';

export interface Scope {
  branch?: string;
}

/** Fields for creating an entry from code (recurring runs, bill payments). */
export interface NewTransaction {
  type: TxnType;
  category: Types.ObjectId | string;
  branch: Types.ObjectId | string;
  amount: number;
  date: Date;
  paymentMethod?: PaymentMethod;
  description?: string;
  reference?: string;
  source: TxnSource;
  recurringExpense?: Types.ObjectId;
  periodDate?: Date;
  bill?: Types.ObjectId;
  createdBy?: Types.ObjectId | string;
}

const DEFAULT_CATEGORIES: [string, TxnType][] = [
  ['Rent', TxnType.Expense],
  ['Electricity', TxnType.Expense],
  ['Gas', TxnType.Expense],
  ['Water', TxnType.Expense],
  ['Internet', TxnType.Expense],
  ['Phone', TxnType.Expense],
  ['Maintenance', TxnType.Expense],
  ['Transport', TxnType.Expense],
  ['Food & Tea', TxnType.Expense],
  ['Marketing', TxnType.Expense],
  ['Miscellaneous', TxnType.Expense],
  ['Other Income', TxnType.Income],
  ['Commission', TxnType.Income],
  ['Scrap Sale', TxnType.Income],
];

@Injectable()
export class FinanceService implements OnModuleInit {
  constructor(
    @InjectModel(FinanceCategory.name)
    private readonly categoryModel: Model<FinanceCategory>,
    @InjectModel(Transaction.name)
    private readonly txnModel: Model<Transaction>,
    @InjectModel(Sale.name) private readonly saleModel: Model<Sale>,
    @InjectModel(Payslip.name) private readonly payslipModel: Model<Payslip>,
    private readonly branches: BranchesService,
    private readonly counter: CounterService,
  ) {}

  /** Adds the common categories once, on a fresh database. */
  async onModuleInit() {
    if ((await this.categoryModel.estimatedDocumentCount()) > 0) return;
    await this.categoryModel.insertMany(
      DEFAULT_CATEGORIES.map(([name, type]) => ({ name, type })),
    );
  }

  // ---------- Categories ----------

  async createCategory(dto: CreateFinanceCategoryDto) {
    try {
      return await this.categoryModel.create(dto);
    } catch (err) {
      throw mapDuplicate(err, 'A category with this name already exists');
    }
  }

  findCategories(type?: string) {
    const filter: QueryFilter<FinanceCategory> = {};
    if (type) filter.type = type as TxnType;
    return this.categoryModel.find(filter).sort({ type: 1, name: 1 }).exec();
  }

  async updateCategory(id: string, dto: UpdateFinanceCategoryDto) {
    try {
      const c = await this.categoryModel
        .findByIdAndUpdate(id, dto, { new: true, runValidators: true })
        .exec();
      if (!c) throw new NotFoundException(`Category ${id} not found`);
      return c;
    } catch (err) {
      throw mapDuplicate(err, 'A category with this name already exists');
    }
  }

  /** Category of the given type, or a clear error. */
  async getCategory(
    id: string | Types.ObjectId,
    type: TxnType,
  ): Promise<FinanceCategoryDocument> {
    const c = await this.categoryModel.findById(id).exec();
    if (!c) throw new NotFoundException(`Category ${String(id)} not found`);
    if (c.type !== type) {
      throw new BadRequestException(`"${c.name}" is not an ${type} category`);
    }
    return c;
  }

  /** Finds an expense category by name, creating it if needed (for bills). */
  async ensureExpenseCategory(name: string): Promise<FinanceCategoryDocument> {
    return this.categoryModel
      .findOneAndUpdate(
        { name, type: TxnType.Expense },
        { $setOnInsert: { name, type: TxnType.Expense, isActive: true } },
        { upsert: true, new: true },
      )
      .exec();
  }

  // ---------- Transactions ----------

  async create(dto: CreateTransactionDto, branch: string, userId: string) {
    await this.branches.findActiveOrFail(branch);
    await this.getCategory(dto.category, dto.type);
    const t = await this.record({
      ...dto,
      branch,
      date: dto.date ? new Date(dto.date) : new Date(),
      source: TxnSource.Manual,
      createdBy: userId,
    });
    return this.findOne(t.id, {});
  }

  /** Creates an entry from code. Throws on a duplicate recurring period. */
  async record(data: NewTransaction): Promise<TransactionDocument> {
    const txnNo = await this.counter.next(
      data.type === TxnType.Expense ? 'EXP' : 'INC',
    );
    return this.txnModel.create({ ...data, txnNo });
  }

  /** GET /finance/transactions?type=expense&category=<id>&branch=<id>&from=&to=&source=bill */
  findAll(
    query: Scope & {
      type?: string;
      category?: string;
      source?: string;
      from?: string;
      to?: string;
    },
  ) {
    const filter: QueryFilter<Transaction> = { ...dateRangeFilter(query) };
    if (query.branch) filter.branch = query.branch;
    if (query.type) filter.type = query.type as TxnType;
    if (query.category) filter.category = query.category;
    if (query.source) filter.source = query.source as TxnSource;
    return this.txnModel
      .find(filter)
      .populate('category', 'name type')
      .populate('branch', 'name code')
      .populate('createdBy', 'name')
      .sort({ date: -1, createdAt: -1 })
      .exec();
  }

  private async getOwned(id: string, scope: Scope) {
    const t = await this.txnModel.findById(id).exec();
    if (!t || (scope.branch && String(t.branch) !== scope.branch)) {
      throw new NotFoundException(`Transaction ${id} not found`);
    }
    return t;
  }

  async findOne(id: string, scope: Scope): Promise<TransactionDocument> {
    const t = await this.getOwned(id, scope);
    await t.populate([
      { path: 'category', select: 'name type' },
      { path: 'branch', select: 'name code' },
      { path: 'createdBy', select: 'name' },
    ]);
    return t;
  }

  async update(id: string, dto: UpdateTransactionDto, scope: Scope) {
    const t = await this.getOwned(id, scope);
    this.assertNotFromBill(t);
    if (dto.category) await this.getCategory(dto.category, t.type);
    t.set(dto);
    await t.save();
    return this.findOne(id, scope);
  }

  async remove(id: string, scope: Scope): Promise<void> {
    const t = await this.getOwned(id, scope);
    this.assertNotFromBill(t);
    await t.deleteOne();
  }

  /** Used by bills when a payment is undone. */
  async deleteById(id: Types.ObjectId): Promise<void> {
    await this.txnModel.findByIdAndDelete(id).exec();
  }

  /** Entries owned by a bill or a partner entry are changed from there. */
  private assertNotFromBill(t: TransactionDocument) {
    if (t.source === TxnSource.Bill) {
      throw new BadRequestException(
        'This entry belongs to a bill; change or unpay the bill instead',
      );
    }
    if (t.source === TxnSource.Partner) {
      throw new BadRequestException(
        'This expense was paid by a partner; change it from the partner entry',
      );
    }
  }

  /** Keeps a partner-paid expense in sync with its partner entry. */
  async updateLinked(
    id: Types.ObjectId,
    changes: { amount?: number; date?: Date; description?: string },
  ): Promise<void> {
    await this.txnModel.findByIdAndUpdate(id, changes).exec();
  }

  // ---------- Reports ----------

  /**
   * Profit & loss for a date range:
   * sales revenue - cost of goods sold = gross profit;
   * gross profit + other income - expenses - salaries = net profit.
   */
  async profitAndLoss(query: Scope & { from?: string; to?: string }) {
    const range = dateRangeFilter(query);
    const branchMatch = query.branch
      ? { branch: new Types.ObjectId(query.branch) }
      : {};

    const [sales] = await this.saleModel
      .aggregate<{
        revenue: number;
        tax: number;
        fbrFee: number;
        cogs: number;
        count: number;
      }>([
        { $match: { ...range, ...branchMatch, isVoid: { $ne: true } } },
        {
          $group: {
            _id: null,
            count: { $sum: 1 },
            revenue: { $sum: '$total' },
            tax: { $sum: { $ifNull: ['$taxIncluded', 0] } },
            fbrFee: { $sum: { $ifNull: ['$fbrServiceFee', 0] } },
            cogs: {
              $sum: {
                $sum: {
                  $map: {
                    input: '$items',
                    as: 'i',
                    in: {
                      $multiply: [
                        { $ifNull: ['$$i.costPrice', 0] },
                        '$$i.quantity',
                      ],
                    },
                  },
                },
              },
            },
          },
        },
      ])
      .exec();

    const byCategory = await this.txnModel
      .aggregate<{ type: TxnType; category: string; total: number }>([
        { $match: { ...range, ...branchMatch } },
        {
          $group: {
            _id: { type: '$type', category: '$category' },
            total: { $sum: '$amount' },
          },
        },
        {
          $lookup: {
            from: this.categoryModel.collection.name,
            localField: '_id.category',
            foreignField: '_id',
            as: 'c',
          },
        },
        {
          $project: {
            _id: 0,
            type: '$_id.type',
            category: { $ifNull: [{ $first: '$c.name' }, 'Unknown'] },
            total: 1,
          },
        },
        { $sort: { total: -1 } },
      ])
      .exec();

    // Salaries count when paid. Employer cost = net paid + loan recoveries.
    const paidAt: Record<string, unknown> = {};
    const r = range.date;
    if (r) paidAt.paidAt = r;
    const [salaries] = await this.payslipModel
      .aggregate<{ total: number }>([
        { $match: { status: PayslipStatus.Paid, ...paidAt, ...branchMatch } },
        {
          $group: {
            _id: null,
            total: { $sum: { $add: ['$netSalary', '$loanDeductionTotal'] } },
          },
        },
      ])
      .exec();

    // Sales tax and the FBR fee are collected for FBR, not earned.
    const revenue = round2(
      (sales?.revenue ?? 0) - (sales?.tax ?? 0) - (sales?.fbrFee ?? 0),
    );
    const cogs = round2(sales?.cogs ?? 0);
    const income = byCategory.filter((c) => c.type === TxnType.Income);
    const expenses = byCategory.filter((c) => c.type === TxnType.Expense);
    const otherIncome = round2(income.reduce((s, c) => s + c.total, 0));
    const totalExpenses = round2(expenses.reduce((s, c) => s + c.total, 0));
    const salaryTotal = round2(salaries?.total ?? 0);
    const grossProfit = round2(revenue - cogs);

    return {
      from: query.from ?? null,
      to: query.to ?? null,
      sales: {
        count: sales?.count ?? 0,
        /** What customers paid. */
        billed: round2(sales?.revenue ?? 0),
        salesTax: round2(sales?.tax ?? 0),
        fbrServiceFee: round2(sales?.fbrFee ?? 0),
        /** billed − sales tax − FBR fee: the shop's own revenue. */
        revenue,
        costOfGoodsSold: cogs,
      },
      grossProfit,
      otherIncome: { total: otherIncome, byCategory: income },
      expenses: { total: totalExpenses, byCategory: expenses },
      salaries: salaryTotal,
      netProfit: round2(
        grossProfit + otherIncome - totalExpenses - salaryTotal,
      ),
    };
  }
}

function mapDuplicate(err: unknown, message: string): unknown {
  if ((err as { code?: number })?.code === 11000) {
    return new ConflictException(message);
  }
  return err;
}
