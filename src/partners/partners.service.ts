import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter, Types } from 'mongoose';
import {
  BranchShareSetting,
  CREDIT_TYPES,
  DistributionShare,
  ShareMode,
  Partner,
  PartnerDocument,
  PartnerEntry,
  PartnerEntryDocument,
  PartnerEntryType,
  Partnership,
  ProfitDistribution,
} from './schemas/partner.schemas';
import {
  CreateDistributionDto,
  CreatePartnerDto,
  CreatePartnerEntryDto,
  CreatePartnershipDto,
  SetShareModeDto,
  UpdatePartnerDto,
  UpdatePartnerEntryDto,
  UpdatePartnershipDto,
} from './dto/partner.dto';
import { BranchesService } from '../branches/branches.service';
import { FinanceService } from '../finance/finance.service';
import {
  PaymentMethod,
  TxnSource,
  TxnType,
} from '../finance/schemas/finance.schemas';
import { CounterService } from '../common/counter.service';
import { dateRangeFilter } from '../common/date-range';
import { parseDay } from '../common/dates';
import { round2 } from '../common/build-line-items';

/** Limit to one branch (branch-bound user or ?branch=); undefined = all. */
export interface Scope {
  branch?: string;
}

const oid = (id: string | Types.ObjectId) => new Types.ObjectId(String(id));

/** +amount for credits, −amount for debits, as a Mongo expression. */
const SIGNED_AMOUNT = {
  $cond: [
    { $in: ['$type', CREDIT_TYPES] },
    '$amount',
    { $multiply: ['$amount', -1] },
  ],
};

@Injectable()
export class PartnersService {
  constructor(
    @InjectModel(Partner.name) private readonly partnerModel: Model<Partner>,
    @InjectModel(Partnership.name)
    private readonly partnershipModel: Model<Partnership>,
    @InjectModel(PartnerEntry.name)
    private readonly entryModel: Model<PartnerEntry>,
    @InjectModel(ProfitDistribution.name)
    private readonly distributionModel: Model<ProfitDistribution>,
    @InjectModel(BranchShareSetting.name)
    private readonly settingModel: Model<BranchShareSetting>,
    private readonly branches: BranchesService,
    private readonly finance: FinanceService,
    private readonly counter: CounterService,
  ) {}

  // ======================= Partners =======================

  createPartner(dto: CreatePartnerDto) {
    return this.partnerModel.create(dto);
  }

  /** Partners with their branch shares and current balances. */
  async findPartners(scope: Scope) {
    const shipFilter: QueryFilter<Partnership> = scope.branch
      ? { branch: scope.branch }
      : {};
    const ships = await this.partnershipModel
      .find(shipFilter)
      .populate('branch', 'name code')
      .exec();
    const partnerIds = scope.branch
      ? [...new Set(ships.map((s) => String(s.partner)))]
      : undefined;
    const partners = await this.partnerModel
      .find(partnerIds ? { _id: { $in: partnerIds } } : {})
      .sort({ name: 1 })
      .exec();
    const balances = await this.balances(scope);
    return partners.map((p) => ({
      ...p.toObject(),
      partnerships: ships
        .filter((s) => s.partner.equals(p._id))
        .map((s) => ({
          _id: s._id,
          branch: s.branch,
          sharePercent: s.sharePercent,
          isActive: s.isActive,
          balance:
            balances.get(`${String(p._id)}:${branchIdOf(s.branch)}`) ?? 0,
        })),
      totalBalance: round2(
        [...balances.entries()]
          .filter(([k]) => k.startsWith(`${String(p._id)}:`))
          .reduce((s, [, v]) => s + v, 0),
      ),
    }));
  }

  async findPartner(id: string): Promise<PartnerDocument> {
    const p = await this.partnerModel.findById(id).exec();
    if (!p) throw new NotFoundException(`Partner ${id} not found`);
    return p;
  }

  async updatePartner(id: string, dto: UpdatePartnerDto) {
    const p = await this.partnerModel
      .findByIdAndUpdate(id, dto, { new: true, runValidators: true })
      .exec();
    if (!p) throw new NotFoundException(`Partner ${id} not found`);
    return p;
  }

  // ======================= Branch shares =======================

  /** Adds a partner to a branch with a share %. Shares in a branch may not exceed 100%. */
  async addPartnership(dto: CreatePartnershipDto) {
    await this.findPartner(dto.partner);
    await this.branches.findActiveOrFail(dto.branch);
    await this.assertShareFits(dto.branch, dto.sharePercent ?? 0);
    try {
      const s = await this.partnershipModel.create({
        ...dto,
        sharePercent: dto.sharePercent ?? 0,
      });
      return s.populate([
        { path: 'partner', select: 'name' },
        { path: 'branch', select: 'name code' },
      ]);
    } catch (err) {
      if ((err as { code?: number })?.code === 11000) {
        throw new ConflictException(
          'This partner is already in this branch; edit the existing share',
        );
      }
      throw err;
    }
  }

  /**
   * Who owns how much of a branch right now, using the branch's share mode.
   * `ready` is false (with `problem`) when profit cannot be distributed yet.
   */
  async branchShares(branch: string) {
    await this.branches.findOne(branch);
    const split = await this.currentShares(branch, new Date());
    const ships = await this.partnershipModel
      .find({ branch })
      .populate('partner', 'name phone')
      .sort({ sharePercent: -1 })
      .exec();
    return {
      branch,
      shareMode: split.mode,
      ready: !split.problem,
      problem: split.problem ?? null,
      current: split.partners.map((p) => ({
        partner: p.partner,
        name: p.name,
        percent: p.percent,
        capital: p.capital,
      })),
      partnerships: ships,
    };
  }

  // ======================= Share mode =======================

  async getShareMode(branch: string): Promise<ShareMode> {
    const s = await this.settingModel.findOne({ branch }).exec();
    return s?.shareMode ?? ShareMode.Fixed;
  }

  async setShareMode(dto: SetShareModeDto) {
    await this.branches.findOne(dto.branch);
    await this.settingModel
      .updateOne(
        { branch: dto.branch },
        { $set: { shareMode: dto.shareMode } },
        { upsert: true },
      )
      .exec();
    return this.branchShares(dto.branch);
  }

  /**
   * Each active partner's weight and % in a branch.
   * - fixed: weight = agreed sharePercent; must total exactly 100.
   * - investment: weight = net capital put in up to `asOf`
   *   (investments + pocket expenses − withdrawals; profit/loss not counted).
   *   A partner with zero or negative capital gets 0%.
   */
  async currentShares(branch: string, asOf: Date) {
    const mode = await this.getShareMode(branch);
    const ships = await this.partnershipModel
      .find({ branch, isActive: true })
      .populate<{ partner: PartnerDocument }>('partner', 'name')
      .exec();

    let partners: {
      partner: Types.ObjectId;
      name: string;
      weight: number;
      percent: number;
      capital?: number;
    }[];
    let problem: string | undefined;

    if (mode === ShareMode.Fixed) {
      partners = ships.map((s) => ({
        partner: s.partner._id,
        name: s.partner.name,
        weight: s.sharePercent,
        percent: s.sharePercent,
      }));
      const total = round2(partners.reduce((t, p) => t + p.weight, 0));
      if (total !== 100) {
        problem = `Fixed shares in this branch add up to ${total}%; they must be exactly 100%`;
      }
    } else {
      const capital = await this.capitalByPartner(branch, asOf);
      partners = ships.map((s) => {
        const c = capital.get(String(s.partner._id)) ?? 0;
        return {
          partner: s.partner._id,
          name: s.partner.name,
          capital: c,
          weight: Math.max(0, c),
          percent: 0,
        };
      });
      const total = partners.reduce((t, p) => t + p.weight, 0);
      if (total <= 0) {
        problem = 'No partner has net investment in this branch yet';
      } else {
        for (const p of partners) p.percent = round2((p.weight / total) * 100);
      }
    }
    if (!ships.length) problem = 'This branch has no active partners';
    partners.sort((a, b) => b.weight - a.weight);
    return { mode, partners, problem };
  }

  /** Net capital per partner in a branch up to a date (end of that day). */
  private async capitalByPartner(branch: string, asOf: Date) {
    const end = new Date(
      Date.UTC(
        asOf.getUTCFullYear(),
        asOf.getUTCMonth(),
        asOf.getUTCDate(),
        23,
        59,
        59,
        999,
      ),
    );
    const rows = await this.entryModel
      .aggregate<{ _id: Types.ObjectId; capital: number }>([
        {
          $match: {
            branch: oid(branch),
            date: { $lte: end },
            type: {
              $in: [
                PartnerEntryType.Investment,
                PartnerEntryType.Expense,
                PartnerEntryType.Withdrawal,
              ],
            },
          },
        },
        { $group: { _id: '$partner', capital: { $sum: SIGNED_AMOUNT } } },
      ])
      .exec();
    return new Map(rows.map((r) => [String(r._id), round2(r.capital)]));
  }

  async updatePartnership(id: string, dto: UpdatePartnershipDto) {
    const s = await this.partnershipModel.findById(id).exec();
    if (!s) throw new NotFoundException(`Partnership ${id} not found`);
    const willBeActive = dto.isActive ?? s.isActive;
    const newShare = dto.sharePercent ?? s.sharePercent;
    if (willBeActive) {
      await this.assertShareFits(String(s.branch), newShare, s._id);
    }
    s.set(dto);
    await s.save();
    return s.populate([
      { path: 'partner', select: 'name' },
      { path: 'branch', select: 'name code' },
    ]);
  }

  private async assertShareFits(
    branch: string,
    share: number,
    exclude?: Types.ObjectId,
  ) {
    const others = await this.partnershipModel
      .find({
        branch,
        isActive: true,
        ...(exclude ? { _id: { $ne: exclude } } : {}),
      })
      .exec();
    const used = round2(others.reduce((t, s) => t + s.sharePercent, 0));
    if (used + share > 100) {
      throw new BadRequestException(
        `Shares in this branch would be ${round2(used + share)}%; only ${round2(100 - used)}% is free`,
      );
    }
  }

  // ======================= Entries =======================

  /**
   * Investment (+), withdrawal (−) or expense paid from pocket (+, and also
   * booked as a branch expense so profit is correct).
   */
  async createEntry(dto: CreatePartnerEntryDto, userId: string) {
    const ship = await this.partnershipModel
      .findOne({ partner: dto.partner, branch: dto.branch })
      .exec();
    if (!ship) {
      throw new BadRequestException(
        'This partner has no share in this branch; add the partnership first',
      );
    }
    const date = dto.date ? parseDay(dto.date, 'date') : new Date();

    if (dto.type === PartnerEntryType.Withdrawal) {
      const balance = await this.balanceOf(dto.partner, dto.branch);
      if (dto.amount > balance) {
        // Allowed (partners can overdraw), but say so in the description.
        dto.description = [
          dto.description,
          `(overdrawn: balance was ${balance})`,
        ]
          .filter(Boolean)
          .join(' ');
      }
    }

    let transaction: Types.ObjectId | undefined;
    if (dto.type === PartnerEntryType.Expense) {
      if (!dto.category) {
        throw new BadRequestException(
          '"category" (expense category) is required',
        );
      }
      const partner = await this.findPartner(dto.partner);
      await this.finance.getCategory(dto.category, TxnType.Expense);
      const txn = await this.finance.record({
        type: TxnType.Expense,
        category: dto.category,
        branch: dto.branch,
        amount: dto.amount,
        date,
        paymentMethod: dto.paymentMethod ?? PaymentMethod.Cash,
        description: [`Paid by partner ${partner.name}`, dto.description]
          .filter(Boolean)
          .join(': '),
        source: TxnSource.Partner,
        createdBy: userId,
      });
      transaction = txn._id;
    }

    const entry = await this.entryModel.create({
      partner: dto.partner,
      branch: dto.branch,
      type: dto.type,
      amount: dto.amount,
      date,
      description: dto.description,
      transaction,
      entryNo: await this.counter.next('PTN'),
      createdBy: userId,
    });
    return this.findEntry(entry.id, {});
  }

  /** GET /partners/entries?partner=&branch=&type=&from=&to= */
  findEntries(
    query: Scope & {
      partner?: string;
      type?: string;
      from?: string;
      to?: string;
    },
  ) {
    const filter: QueryFilter<PartnerEntry> = { ...dateRangeFilter(query) };
    if (query.branch) filter.branch = query.branch;
    if (query.partner) filter.partner = query.partner;
    if (query.type) filter.type = query.type as PartnerEntryType;
    return this.entryModel
      .find(filter)
      .populate('partner', 'name')
      .populate('branch', 'name code')
      .populate('createdBy', 'name')
      .sort({ date: -1, createdAt: -1 })
      .exec();
  }

  private async getEntry(
    id: string,
    scope: Scope,
  ): Promise<PartnerEntryDocument> {
    const e = await this.entryModel.findById(id).exec();
    if (!e || (scope.branch && String(e.branch) !== scope.branch)) {
      throw new NotFoundException(`Entry ${id} not found`);
    }
    return e;
  }

  async findEntry(id: string, scope: Scope) {
    const e = await this.getEntry(id, scope);
    return e.populate([
      { path: 'partner', select: 'name' },
      { path: 'branch', select: 'name code' },
      { path: 'createdBy', select: 'name' },
    ]);
  }

  async updateEntry(id: string, dto: UpdatePartnerEntryDto, scope: Scope) {
    const e = await this.getEntry(id, scope);
    this.assertManual(e);
    const date = dto.date ? parseDay(dto.date, 'date') : undefined;
    if (dto.amount !== undefined) e.amount = dto.amount;
    if (date) e.date = date;
    if (dto.description !== undefined) e.description = dto.description;
    await e.save();
    if (e.transaction) {
      await this.finance.updateLinked(e.transaction, {
        amount: e.amount,
        date: e.date,
      });
    }
    return this.findEntry(id, scope);
  }

  async removeEntry(id: string, scope: Scope): Promise<void> {
    const e = await this.getEntry(id, scope);
    this.assertManual(e);
    if (e.transaction) await this.finance.deleteById(e.transaction);
    await e.deleteOne();
  }

  private assertManual(e: PartnerEntryDocument) {
    if (e.distribution) {
      throw new BadRequestException(
        'Profit/loss entries come from a distribution; delete the distribution instead',
      );
    }
  }

  // ======================= Profit distribution =======================

  /**
   * Splits a branch's net profit (or loss) for a period between its active
   * partners by share %. Shares must add up to exactly 100%, and periods
   * may not overlap a previous distribution of the same branch.
   */
  async distribute(dto: CreateDistributionDto, userId: string) {
    const fromDate = parseDay(dto.fromDate, 'fromDate');
    const toDate = parseDay(dto.toDate, 'toDate');
    if (toDate < fromDate) {
      throw new BadRequestException('toDate must be on or after fromDate');
    }
    await this.branches.findOne(dto.branch);

    const overlap = await this.distributionModel
      .findOne({
        branch: dto.branch,
        fromDate: { $lte: toDate },
        toDate: { $gte: fromDate },
      })
      .exec();
    if (overlap) {
      throw new ConflictException(
        `This period overlaps distribution ${overlap.distributionNo} ` +
          `(${iso(overlap.fromDate)} to ${iso(overlap.toDate)})`,
      );
    }

    // Capital counts up to the last day of the period.
    const split = await this.currentShares(dto.branch, toDate);
    if (split.problem) throw new BadRequestException(split.problem);

    const pl = await this.finance.profitAndLoss({
      branch: dto.branch,
      from: iso(fromDate),
      to: iso(toDate),
    });
    const net = pl.netProfit;

    // Split by weight, giving any rounding remainder to the largest share.
    const totalWeight = split.partners.reduce((t, p) => t + p.weight, 0);
    const shares: DistributionShare[] = split.partners
      .filter((p) => p.weight > 0)
      .map((p) => ({
        partner: p.partner,
        partnerName: p.name,
        sharePercent: p.percent,
        capital: p.capital,
        amount: round2((net * p.weight) / totalWeight),
      }));
    const diff = round2(net - shares.reduce((t, s) => t + s.amount, 0));
    if (diff !== 0 && shares.length) {
      const largest = shares.reduce((a, b) =>
        b.sharePercent > a.sharePercent ? b : a,
      );
      largest.amount = round2(largest.amount + diff);
    }

    const distribution = await this.distributionModel.create({
      distributionNo: await this.counter.next('DST'),
      branch: dto.branch,
      fromDate,
      toDate,
      shareMode: split.mode,
      netProfit: net,
      profitAndLoss: pl,
      shares,
      note: dto.note,
      createdBy: userId,
    });

    for (const s of shares) {
      if (s.amount === 0) continue;
      await this.entryModel.create({
        entryNo: await this.counter.next('PTN'),
        partner: s.partner,
        branch: dto.branch,
        type: s.amount > 0 ? PartnerEntryType.Profit : PartnerEntryType.Loss,
        amount: Math.abs(s.amount),
        date: toDate,
        description:
          `${s.amount > 0 ? 'Profit' : 'Loss'} share ${s.sharePercent}% ` +
          `(${iso(fromDate)} to ${iso(toDate)})`,
        distribution: distribution._id,
        createdBy: userId,
      });
    }
    return this.findDistribution(distribution.id, {});
  }

  findDistributions(scope: Scope) {
    const filter: QueryFilter<ProfitDistribution> = scope.branch
      ? { branch: scope.branch }
      : {};
    return this.distributionModel
      .find(filter)
      .select('-profitAndLoss')
      .populate('branch', 'name code')
      .populate('createdBy', 'name')
      .sort({ toDate: -1 })
      .exec();
  }

  async findDistribution(id: string, scope: Scope) {
    const d = await this.distributionModel.findById(id).exec();
    if (!d || (scope.branch && String(d.branch) !== scope.branch)) {
      throw new NotFoundException(`Distribution ${id} not found`);
    }
    return d.populate([
      { path: 'branch', select: 'name code' },
      { path: 'createdBy', select: 'name' },
    ]);
  }

  /** Undoes a distribution: its profit/loss entries are removed. */
  async removeDistribution(id: string, scope: Scope): Promise<void> {
    const d = await this.findDistribution(id, scope);
    await this.entryModel.deleteMany({ distribution: d._id }).exec();
    await d.deleteOne();
  }

  // ======================= Balances & statements =======================

  /** Map of "partnerId:branchId" -> balance. */
  private async balances(scope: Scope & { partner?: string }) {
    const match: Record<string, unknown> = {};
    if (scope.branch) match.branch = oid(scope.branch);
    if (scope.partner) match.partner = oid(scope.partner);
    const rows = await this.entryModel
      .aggregate<{
        _id: { partner: Types.ObjectId; branch: Types.ObjectId };
        balance: number;
      }>([
        { $match: match },
        {
          $group: {
            _id: { partner: '$partner', branch: '$branch' },
            balance: { $sum: SIGNED_AMOUNT },
          },
        },
      ])
      .exec();
    return new Map(
      rows.map((r) => [
        `${String(r._id.partner)}:${String(r._id.branch)}`,
        round2(r.balance),
      ]),
    );
  }

  async balanceOf(partner: string, branch: string): Promise<number> {
    const map = await this.balances({ partner, branch });
    return map.get(`${partner}:${branch}`) ?? 0;
  }

  /**
   * A partner's capital account: every entry with a running balance, plus
   * totals by type. Optionally for one branch and/or a date range (the
   * opening balance covers everything before `from`).
   */
  async statement(
    partnerId: string,
    query: Scope & { from?: string; to?: string },
  ) {
    const partner = await this.findPartner(partnerId);
    const base: Record<string, unknown> = { partner: partner._id };
    if (query.branch) base.branch = oid(query.branch);

    let opening = 0;
    if (query.from) {
      const [row] = await this.entryModel
        .aggregate<{ total: number }>([
          { $match: { ...base, date: { $lt: parseDay(query.from, 'from') } } },
          { $group: { _id: null, total: { $sum: SIGNED_AMOUNT } } },
        ])
        .exec();
      opening = round2(row?.total ?? 0);
    }

    const entries = await this.entryModel
      .find({ ...base, ...dateRangeFilter(query) })
      .populate('branch', 'name code')
      .sort({ date: 1, createdAt: 1 })
      .exec();

    let balance = opening;
    const totals: Record<PartnerEntryType, number> = {
      investment: 0,
      withdrawal: 0,
      expense: 0,
      profit: 0,
      loss: 0,
    };
    const lines = entries.map((e) => {
      const credit = CREDIT_TYPES.includes(e.type);
      balance = round2(balance + (credit ? e.amount : -e.amount));
      totals[e.type] = round2(totals[e.type] + e.amount);
      return {
        _id: e._id,
        entryNo: e.entryNo,
        date: e.date,
        branch: e.branch,
        type: e.type,
        description: e.description ?? '',
        credit: credit ? e.amount : 0,
        debit: credit ? 0 : e.amount,
        balance,
      };
    });

    return {
      partner: { _id: partner._id, name: partner.name },
      from: query.from ?? null,
      to: query.to ?? null,
      openingBalance: opening,
      totals,
      closingBalance: balance,
      lines,
    };
  }
}

function iso(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Branch id whether the field is populated or not. */
function branchIdOf(b: unknown): string {
  const maybe = b as { _id?: Types.ObjectId };
  return String(maybe?._id ?? b);
}
