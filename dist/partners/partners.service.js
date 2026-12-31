"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PartnersService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const partner_schemas_1 = require("./schemas/partner.schemas");
const branches_service_1 = require("../branches/branches.service");
const finance_service_1 = require("../finance/finance.service");
const finance_schemas_1 = require("../finance/schemas/finance.schemas");
const counter_service_1 = require("../common/counter.service");
const date_range_1 = require("../common/date-range");
const dates_1 = require("../common/dates");
const build_line_items_1 = require("../common/build-line-items");
const oid = (id) => new mongoose_2.Types.ObjectId(String(id));
const SIGNED_AMOUNT = {
    $cond: [
        { $in: ['$type', partner_schemas_1.CREDIT_TYPES] },
        '$amount',
        { $multiply: ['$amount', -1] },
    ],
};
let PartnersService = class PartnersService {
    partnerModel;
    partnershipModel;
    entryModel;
    distributionModel;
    settingModel;
    branches;
    finance;
    counter;
    constructor(partnerModel, partnershipModel, entryModel, distributionModel, settingModel, branches, finance, counter) {
        this.partnerModel = partnerModel;
        this.partnershipModel = partnershipModel;
        this.entryModel = entryModel;
        this.distributionModel = distributionModel;
        this.settingModel = settingModel;
        this.branches = branches;
        this.finance = finance;
        this.counter = counter;
    }
    createPartner(dto) {
        return this.partnerModel.create(dto);
    }
    async findPartners(scope) {
        const shipFilter = scope.branch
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
                balance: balances.get(`${String(p._id)}:${branchIdOf(s.branch)}`) ?? 0,
            })),
            totalBalance: (0, build_line_items_1.round2)([...balances.entries()]
                .filter(([k]) => k.startsWith(`${String(p._id)}:`))
                .reduce((s, [, v]) => s + v, 0)),
        }));
    }
    async findPartner(id) {
        const p = await this.partnerModel.findById(id).exec();
        if (!p)
            throw new common_1.NotFoundException(`Partner ${id} not found`);
        return p;
    }
    async updatePartner(id, dto) {
        const p = await this.partnerModel
            .findByIdAndUpdate(id, dto, { new: true, runValidators: true })
            .exec();
        if (!p)
            throw new common_1.NotFoundException(`Partner ${id} not found`);
        return p;
    }
    async addPartnership(dto) {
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
        }
        catch (err) {
            if (err?.code === 11000) {
                throw new common_1.ConflictException('This partner is already in this branch; edit the existing share');
            }
            throw err;
        }
    }
    async branchShares(branch) {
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
    async getShareMode(branch) {
        const s = await this.settingModel.findOne({ branch }).exec();
        return s?.shareMode ?? partner_schemas_1.ShareMode.Fixed;
    }
    async setShareMode(dto) {
        await this.branches.findOne(dto.branch);
        await this.settingModel
            .updateOne({ branch: dto.branch }, { $set: { shareMode: dto.shareMode } }, { upsert: true })
            .exec();
        return this.branchShares(dto.branch);
    }
    async currentShares(branch, asOf) {
        const mode = await this.getShareMode(branch);
        const ships = await this.partnershipModel
            .find({ branch, isActive: true })
            .populate('partner', 'name')
            .exec();
        let partners;
        let problem;
        if (mode === partner_schemas_1.ShareMode.Fixed) {
            partners = ships.map((s) => ({
                partner: s.partner._id,
                name: s.partner.name,
                weight: s.sharePercent,
                percent: s.sharePercent,
            }));
            const total = (0, build_line_items_1.round2)(partners.reduce((t, p) => t + p.weight, 0));
            if (total !== 100) {
                problem = `Fixed shares in this branch add up to ${total}%; they must be exactly 100%`;
            }
        }
        else {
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
            }
            else {
                for (const p of partners)
                    p.percent = (0, build_line_items_1.round2)((p.weight / total) * 100);
            }
        }
        if (!ships.length)
            problem = 'This branch has no active partners';
        partners.sort((a, b) => b.weight - a.weight);
        return { mode, partners, problem };
    }
    async capitalByPartner(branch, asOf) {
        const end = new Date(Date.UTC(asOf.getUTCFullYear(), asOf.getUTCMonth(), asOf.getUTCDate(), 23, 59, 59, 999));
        const rows = await this.entryModel
            .aggregate([
            {
                $match: {
                    branch: oid(branch),
                    date: { $lte: end },
                    type: {
                        $in: [
                            partner_schemas_1.PartnerEntryType.Investment,
                            partner_schemas_1.PartnerEntryType.Expense,
                            partner_schemas_1.PartnerEntryType.Withdrawal,
                        ],
                    },
                },
            },
            { $group: { _id: '$partner', capital: { $sum: SIGNED_AMOUNT } } },
        ])
            .exec();
        return new Map(rows.map((r) => [String(r._id), (0, build_line_items_1.round2)(r.capital)]));
    }
    async updatePartnership(id, dto) {
        const s = await this.partnershipModel.findById(id).exec();
        if (!s)
            throw new common_1.NotFoundException(`Partnership ${id} not found`);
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
    async assertShareFits(branch, share, exclude) {
        const others = await this.partnershipModel
            .find({
            branch,
            isActive: true,
            ...(exclude ? { _id: { $ne: exclude } } : {}),
        })
            .exec();
        const used = (0, build_line_items_1.round2)(others.reduce((t, s) => t + s.sharePercent, 0));
        if (used + share > 100) {
            throw new common_1.BadRequestException(`Shares in this branch would be ${(0, build_line_items_1.round2)(used + share)}%; only ${(0, build_line_items_1.round2)(100 - used)}% is free`);
        }
    }
    async createEntry(dto, userId) {
        const ship = await this.partnershipModel
            .findOne({ partner: dto.partner, branch: dto.branch })
            .exec();
        if (!ship) {
            throw new common_1.BadRequestException('This partner has no share in this branch; add the partnership first');
        }
        const date = dto.date ? (0, dates_1.parseDay)(dto.date, 'date') : new Date();
        if (dto.type === partner_schemas_1.PartnerEntryType.Withdrawal) {
            const balance = await this.balanceOf(dto.partner, dto.branch);
            if (dto.amount > balance) {
                dto.description = [
                    dto.description,
                    `(overdrawn: balance was ${balance})`,
                ]
                    .filter(Boolean)
                    .join(' ');
            }
        }
        let transaction;
        if (dto.type === partner_schemas_1.PartnerEntryType.Expense) {
            if (!dto.category) {
                throw new common_1.BadRequestException('"category" (expense category) is required');
            }
            const partner = await this.findPartner(dto.partner);
            await this.finance.getCategory(dto.category, finance_schemas_1.TxnType.Expense);
            const txn = await this.finance.record({
                type: finance_schemas_1.TxnType.Expense,
                category: dto.category,
                branch: dto.branch,
                amount: dto.amount,
                date,
                paymentMethod: dto.paymentMethod ?? finance_schemas_1.PaymentMethod.Cash,
                description: [`Paid by partner ${partner.name}`, dto.description]
                    .filter(Boolean)
                    .join(': '),
                source: finance_schemas_1.TxnSource.Partner,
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
    findEntries(query) {
        const filter = { ...(0, date_range_1.dateRangeFilter)(query) };
        if (query.branch)
            filter.branch = query.branch;
        if (query.partner)
            filter.partner = query.partner;
        if (query.type)
            filter.type = query.type;
        return this.entryModel
            .find(filter)
            .populate('partner', 'name')
            .populate('branch', 'name code')
            .populate('createdBy', 'name')
            .sort({ date: -1, createdAt: -1 })
            .exec();
    }
    async getEntry(id, scope) {
        const e = await this.entryModel.findById(id).exec();
        if (!e || (scope.branch && String(e.branch) !== scope.branch)) {
            throw new common_1.NotFoundException(`Entry ${id} not found`);
        }
        return e;
    }
    async findEntry(id, scope) {
        const e = await this.getEntry(id, scope);
        return e.populate([
            { path: 'partner', select: 'name' },
            { path: 'branch', select: 'name code' },
            { path: 'createdBy', select: 'name' },
        ]);
    }
    async updateEntry(id, dto, scope) {
        const e = await this.getEntry(id, scope);
        this.assertManual(e);
        const date = dto.date ? (0, dates_1.parseDay)(dto.date, 'date') : undefined;
        if (dto.amount !== undefined)
            e.amount = dto.amount;
        if (date)
            e.date = date;
        if (dto.description !== undefined)
            e.description = dto.description;
        await e.save();
        if (e.transaction) {
            await this.finance.updateLinked(e.transaction, {
                amount: e.amount,
                date: e.date,
            });
        }
        return this.findEntry(id, scope);
    }
    async removeEntry(id, scope) {
        const e = await this.getEntry(id, scope);
        this.assertManual(e);
        if (e.transaction)
            await this.finance.deleteById(e.transaction);
        await e.deleteOne();
    }
    assertManual(e) {
        if (e.distribution) {
            throw new common_1.BadRequestException('Profit/loss entries come from a distribution; delete the distribution instead');
        }
    }
    async distribute(dto, userId) {
        const fromDate = (0, dates_1.parseDay)(dto.fromDate, 'fromDate');
        const toDate = (0, dates_1.parseDay)(dto.toDate, 'toDate');
        if (toDate < fromDate) {
            throw new common_1.BadRequestException('toDate must be on or after fromDate');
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
            throw new common_1.ConflictException(`This period overlaps distribution ${overlap.distributionNo} ` +
                `(${iso(overlap.fromDate)} to ${iso(overlap.toDate)})`);
        }
        const split = await this.currentShares(dto.branch, toDate);
        if (split.problem)
            throw new common_1.BadRequestException(split.problem);
        const pl = await this.finance.profitAndLoss({
            branch: dto.branch,
            from: iso(fromDate),
            to: iso(toDate),
        });
        const net = pl.netProfit;
        const totalWeight = split.partners.reduce((t, p) => t + p.weight, 0);
        const shares = split.partners
            .filter((p) => p.weight > 0)
            .map((p) => ({
            partner: p.partner,
            partnerName: p.name,
            sharePercent: p.percent,
            capital: p.capital,
            amount: (0, build_line_items_1.round2)((net * p.weight) / totalWeight),
        }));
        const diff = (0, build_line_items_1.round2)(net - shares.reduce((t, s) => t + s.amount, 0));
        if (diff !== 0 && shares.length) {
            const largest = shares.reduce((a, b) => b.sharePercent > a.sharePercent ? b : a);
            largest.amount = (0, build_line_items_1.round2)(largest.amount + diff);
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
            if (s.amount === 0)
                continue;
            await this.entryModel.create({
                entryNo: await this.counter.next('PTN'),
                partner: s.partner,
                branch: dto.branch,
                type: s.amount > 0 ? partner_schemas_1.PartnerEntryType.Profit : partner_schemas_1.PartnerEntryType.Loss,
                amount: Math.abs(s.amount),
                date: toDate,
                description: `${s.amount > 0 ? 'Profit' : 'Loss'} share ${s.sharePercent}% ` +
                    `(${iso(fromDate)} to ${iso(toDate)})`,
                distribution: distribution._id,
                createdBy: userId,
            });
        }
        return this.findDistribution(distribution.id, {});
    }
    findDistributions(scope) {
        const filter = scope.branch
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
    async findDistribution(id, scope) {
        const d = await this.distributionModel.findById(id).exec();
        if (!d || (scope.branch && String(d.branch) !== scope.branch)) {
            throw new common_1.NotFoundException(`Distribution ${id} not found`);
        }
        return d.populate([
            { path: 'branch', select: 'name code' },
            { path: 'createdBy', select: 'name' },
        ]);
    }
    async removeDistribution(id, scope) {
        const d = await this.findDistribution(id, scope);
        await this.entryModel.deleteMany({ distribution: d._id }).exec();
        await d.deleteOne();
    }
    async balances(scope) {
        const match = {};
        if (scope.branch)
            match.branch = oid(scope.branch);
        if (scope.partner)
            match.partner = oid(scope.partner);
        const rows = await this.entryModel
            .aggregate([
            { $match: match },
            {
                $group: {
                    _id: { partner: '$partner', branch: '$branch' },
                    balance: { $sum: SIGNED_AMOUNT },
                },
            },
        ])
            .exec();
        return new Map(rows.map((r) => [
            `${String(r._id.partner)}:${String(r._id.branch)}`,
            (0, build_line_items_1.round2)(r.balance),
        ]));
    }
    async balanceOf(partner, branch) {
        const map = await this.balances({ partner, branch });
        return map.get(`${partner}:${branch}`) ?? 0;
    }
    async statement(partnerId, query) {
        const partner = await this.findPartner(partnerId);
        const base = { partner: partner._id };
        if (query.branch)
            base.branch = oid(query.branch);
        let opening = 0;
        if (query.from) {
            const [row] = await this.entryModel
                .aggregate([
                { $match: { ...base, date: { $lt: (0, dates_1.parseDay)(query.from, 'from') } } },
                { $group: { _id: null, total: { $sum: SIGNED_AMOUNT } } },
            ])
                .exec();
            opening = (0, build_line_items_1.round2)(row?.total ?? 0);
        }
        const entries = await this.entryModel
            .find({ ...base, ...(0, date_range_1.dateRangeFilter)(query) })
            .populate('branch', 'name code')
            .sort({ date: 1, createdAt: 1 })
            .exec();
        let balance = opening;
        const totals = {
            investment: 0,
            withdrawal: 0,
            expense: 0,
            profit: 0,
            loss: 0,
        };
        const lines = entries.map((e) => {
            const credit = partner_schemas_1.CREDIT_TYPES.includes(e.type);
            balance = (0, build_line_items_1.round2)(balance + (credit ? e.amount : -e.amount));
            totals[e.type] = (0, build_line_items_1.round2)(totals[e.type] + e.amount);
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
};
exports.PartnersService = PartnersService;
exports.PartnersService = PartnersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(partner_schemas_1.Partner.name)),
    __param(1, (0, mongoose_1.InjectModel)(partner_schemas_1.Partnership.name)),
    __param(2, (0, mongoose_1.InjectModel)(partner_schemas_1.PartnerEntry.name)),
    __param(3, (0, mongoose_1.InjectModel)(partner_schemas_1.ProfitDistribution.name)),
    __param(4, (0, mongoose_1.InjectModel)(partner_schemas_1.BranchShareSetting.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        branches_service_1.BranchesService,
        finance_service_1.FinanceService,
        counter_service_1.CounterService])
], PartnersService);
function iso(d) {
    return d.toISOString().slice(0, 10);
}
function branchIdOf(b) {
    const maybe = b;
    return String(maybe?._id ?? b);
}
//# sourceMappingURL=partners.service.js.map