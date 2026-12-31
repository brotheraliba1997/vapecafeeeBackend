import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  OnApplicationBootstrap,
  OnModuleDestroy,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter } from 'mongoose';
import {
  Frequency,
  RecurringExpense,
  RecurringExpenseDocument,
  TxnSource,
  TxnType,
} from './schemas/finance.schemas';
import { CreateRecurringDto, UpdateRecurringDto } from './dto/finance.dto';
import { FinanceService, Scope } from './finance.service';
import { BranchesService } from '../branches/branches.service';
import { parseDay } from '../common/dates';

const HOUR_MS = 60 * 60 * 1000;
/** Safety cap on catch-up entries per run (e.g. a daily expense 1 year back). */
const MAX_CATCH_UP = 400;

@Injectable()
export class RecurringService
  implements OnApplicationBootstrap, OnModuleDestroy
{
  private readonly logger = new Logger(RecurringService.name);
  private timer?: NodeJS.Timeout;
  private running = false;

  constructor(
    @InjectModel(RecurringExpense.name)
    private readonly recurringModel: Model<RecurringExpense>,
    private readonly finance: FinanceService,
    private readonly branches: BranchesService,
  ) {}

  /** Books due entries at startup, then checks every hour. */
  onApplicationBootstrap() {
    void this.runDueSafely();
    this.timer = setInterval(() => void this.runDueSafely(), HOUR_MS);
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  async create(dto: CreateRecurringDto, branch: string, userId: string) {
    await this.branches.findActiveOrFail(branch);
    await this.finance.getCategory(dto.category, TxnType.Expense);
    const startDate = parseDay(dto.startDate, 'startDate');
    const endDate = dto.endDate ? parseDay(dto.endDate, 'endDate') : undefined;
    if (endDate && endDate < startDate) {
      throw new BadRequestException('endDate must be after startDate');
    }
    const r = await this.recurringModel.create({
      ...dto,
      branch,
      startDate,
      endDate,
      nextRunDate: startDate,
      createdBy: userId,
    });
    // A start date of today or earlier is booked right away.
    await this.runDue();
    return this.findOne(r.id, {});
  }

  findAll(query: Scope & { active?: string }) {
    const filter: QueryFilter<RecurringExpense> = {};
    if (query.branch) filter.branch = query.branch;
    if (query.active === 'true') filter.isActive = true;
    if (query.active === 'false') filter.isActive = false;
    return this.recurringModel
      .find(filter)
      .populate('category', 'name')
      .populate('branch', 'name code')
      .sort({ nextRunDate: 1 })
      .exec();
  }

  private async getOwned(id: string, scope: Scope) {
    const r = await this.recurringModel.findById(id).exec();
    if (!r || (scope.branch && String(r.branch) !== scope.branch)) {
      throw new NotFoundException(`Recurring expense ${id} not found`);
    }
    return r;
  }

  async findOne(id: string, scope: Scope): Promise<RecurringExpenseDocument> {
    const r = await this.getOwned(id, scope);
    await r.populate([
      { path: 'category', select: 'name' },
      { path: 'branch', select: 'name code' },
    ]);
    return r;
  }

  /** Changes apply to future entries only; already-booked ones stay. */
  async update(id: string, dto: UpdateRecurringDto, scope: Scope) {
    const r = await this.getOwned(id, scope);
    if (dto.category) {
      await this.finance.getCategory(dto.category, TxnType.Expense);
    }
    const { endDate, ...rest } = dto;
    r.set(rest);
    if (endDate !== undefined) r.endDate = parseDay(endDate, 'endDate');
    await r.save();
    return this.findOne(id, scope);
  }

  /** Stops future entries (past entries are kept). */
  async stop(id: string, scope: Scope) {
    const r = await this.getOwned(id, scope);
    r.isActive = false;
    await r.save();
    return this.findOne(id, scope);
  }

  /**
   * Books every due period of every active recurring expense, up to today.
   * Safe to call repeatedly: a unique index stops double entries.
   */
  async runDue(now = new Date()): Promise<number> {
    const today = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
    );
    const due = await this.recurringModel
      .find({ isActive: true, nextRunDate: { $lte: today } })
      .exec();

    let booked = 0;
    for (const r of due) {
      let next = r.nextRunDate;
      for (let i = 0; i < MAX_CATCH_UP && next <= today; i++) {
        if (r.endDate && next > r.endDate) break;
        try {
          await this.finance.record({
            type: TxnType.Expense,
            category: r.category,
            branch: r.branch,
            amount: r.amount,
            date: next,
            paymentMethod: r.paymentMethod,
            description: r.description ? `${r.name}: ${r.description}` : r.name,
            source: TxnSource.Recurring,
            recurringExpense: r._id,
            periodDate: next,
            createdBy: r.createdBy,
          });
          booked++;
        } catch (err) {
          // Already booked for this period (another run got there first).
          if ((err as { code?: number })?.code !== 11000) throw err;
        }
        next = nextDate(next, r.frequency, r.startDate);
      }
      r.nextRunDate = next;
      r.lastRunAt = new Date();
      if (r.endDate && next > r.endDate) r.isActive = false;
      await r.save();
    }
    return booked;
  }

  private async runDueSafely() {
    if (this.running) return;
    this.running = true;
    try {
      const n = await this.runDue();
      if (n)
        this.logger.log(
          `Booked ${n} recurring expense entr${n === 1 ? 'y' : 'ies'}`,
        );
    } catch (err) {
      this.logger.error('Recurring expense run failed', err as Error);
    } finally {
      this.running = false;
    }
  }
}

/** The due date after `from`, keeping the start date's day of month. */
export function nextDate(from: Date, freq: Frequency, anchor: Date): Date {
  const y = from.getUTCFullYear();
  const m = from.getUTCMonth();
  const d = from.getUTCDate();
  switch (freq) {
    case Frequency.Daily:
      return new Date(Date.UTC(y, m, d + 1));
    case Frequency.Weekly:
      return new Date(Date.UTC(y, m, d + 7));
    case Frequency.Monthly:
      return clampDay(y, m + 1, anchor.getUTCDate());
    case Frequency.Yearly:
      return clampDay(y + 1, anchor.getUTCMonth(), anchor.getUTCDate());
  }
}

/** e.g. the 31st in February becomes the 28th/29th. */
function clampDay(year: number, month: number, day: number): Date {
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(year, month, Math.min(day, lastDay)));
}
