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
exports.CustomersService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const customer_schemas_1 = require("./customer.schemas");
const sale_schema_1 = require("../sale/schemas/sale.schema");
const payment_method_schema_1 = require("../payment-methods/payment-method.schema");
const payment_methods_service_1 = require("../payment-methods/payment-methods.service");
const branches_service_1 = require("../branches/branches.service");
const counter_service_1 = require("../common/counter.service");
const escape_regex_1 = require("../common/escape-regex");
const date_range_1 = require("../common/date-range");
const build_line_items_1 = require("../common/build-line-items");
let CustomersService = class CustomersService {
    customerModel;
    paymentModel;
    saleModel;
    methods;
    branches;
    counter;
    constructor(customerModel, paymentModel, saleModel, methods, branches, counter) {
        this.customerModel = customerModel;
        this.paymentModel = paymentModel;
        this.saleModel = saleModel;
        this.methods = methods;
        this.branches = branches;
        this.counter = counter;
    }
    create(dto) {
        return this.customerModel.create(dto);
    }
    async findAll(query) {
        const filter = {};
        if (query.search) {
            const rx = new RegExp((0, escape_regex_1.escapeRegex)(query.search), 'i');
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
    async findOne(id) {
        const c = await this.customerModel.findById(id).exec();
        if (!c)
            throw new common_1.NotFoundException(`Customer ${id} not found`);
        return c;
    }
    async findOneWithBalance(id) {
        const c = await this.findOne(id);
        return { ...c.toObject(), balance: await this.balanceOf(c._id) };
    }
    async update(id, dto) {
        const c = await this.customerModel
            .findByIdAndUpdate(id, dto, { new: true, runValidators: true })
            .exec();
        if (!c)
            throw new common_1.NotFoundException(`Customer ${id} not found`);
        return this.findOneWithBalance(id);
    }
    async checkForSale(customerId, kind, amount) {
        if (!customerId) {
            if (kind === payment_method_schema_1.PaymentKind.Credit) {
                throw new common_1.BadRequestException('Choose a customer for an udhaar (credit) sale');
            }
            return null;
        }
        const c = await this.findOne(customerId);
        if (!c.isActive)
            throw new common_1.BadRequestException(`Customer "${c.name}" is inactive`);
        if (kind === payment_method_schema_1.PaymentKind.Credit && c.creditLimit != null) {
            const balance = await this.balanceOf(c._id);
            if (balance + amount > c.creditLimit) {
                throw new common_1.BadRequestException(`Credit limit exceeded for "${c.name}": owes ${balance}, limit ${c.creditLimit}, this bill ${amount}`);
            }
        }
        return c;
    }
    async receivePayment(customerId, dto, branch, userId) {
        const c = await this.findOne(customerId);
        await this.branches.findActiveOrFail(branch);
        const method = await this.methods.resolveForSale(dto.paymentMethod);
        if (method.kind === payment_method_schema_1.PaymentKind.Credit) {
            throw new common_1.BadRequestException('Use a real payment method (cash, card...) to receive money');
        }
        const balance = await this.balanceOf(c._id);
        if (dto.amount > balance) {
            throw new common_1.BadRequestException(`"${c.name}" only owes ${balance}`);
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
    async removePayment(paymentId, branch) {
        const p = await this.paymentModel.findById(paymentId).exec();
        if (!p || (branch && String(p.branch) !== branch)) {
            throw new common_1.NotFoundException(`Payment ${paymentId} not found`);
        }
        await p.deleteOne();
    }
    async ledger(customerId, query) {
        const c = await this.findOne(customerId);
        const range = (0, date_range_1.dateRangeFilter)(query);
        const [sales, payments] = await Promise.all([
            this.saleModel
                .find({
                customer: c._id,
                paymentKind: payment_method_schema_1.PaymentKind.Credit,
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
                type: 'sale',
                branch: s.branch,
                description: 'Udhaar sale',
                debit: s.total,
                credit: 0,
            })),
            ...payments.map((p) => ({
                date: p.date,
                ref: p.receiptNo,
                type: 'payment',
                branch: p.branch,
                description: `Payment (${p.paymentMethodName})${p.reference ? ' ' + p.reference : ''}`,
                debit: 0,
                credit: p.amount,
            })),
        ].sort((a, b) => a.date.getTime() - b.date.getTime());
        let balance = opening;
        const withBalance = lines.map((l) => {
            balance = (0, build_line_items_1.round2)(balance + l.debit - l.credit);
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
    paymentsBetween(branch, start, end) {
        return this.paymentModel
            .find({ branch, date: { $gte: start, $lte: end } })
            .exec();
    }
    async balanceOf(customer, dateCond) {
        const map = await this.balances([customer], dateCond);
        return map.get(String(customer)) ?? 0;
    }
    async balances(ids, dateCond) {
        const date = dateCond ? { date: dateCond } : {};
        const [sales, paid] = await Promise.all([
            this.saleModel
                .aggregate([
                {
                    $match: {
                        customer: { $in: ids },
                        paymentKind: payment_method_schema_1.PaymentKind.Credit,
                        isVoid: { $ne: true },
                        ...date,
                    },
                },
                { $group: { _id: '$customer', total: { $sum: '$total' } } },
            ])
                .exec(),
            this.paymentModel
                .aggregate([
                { $match: { customer: { $in: ids }, ...date } },
                { $group: { _id: '$customer', total: { $sum: '$amount' } } },
            ])
                .exec(),
        ]);
        const map = new Map();
        for (const s of sales)
            map.set(String(s._id), s.total);
        for (const p of paid) {
            map.set(String(p._id), (0, build_line_items_1.round2)((map.get(String(p._id)) ?? 0) - p.total));
        }
        for (const [k, v] of map)
            map.set(k, (0, build_line_items_1.round2)(v));
        return map;
    }
};
exports.CustomersService = CustomersService;
exports.CustomersService = CustomersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(customer_schemas_1.Customer.name)),
    __param(1, (0, mongoose_1.InjectModel)(customer_schemas_1.CustomerPayment.name)),
    __param(2, (0, mongoose_1.InjectModel)(sale_schema_1.Sale.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        payment_methods_service_1.PaymentMethodsService,
        branches_service_1.BranchesService,
        counter_service_1.CounterService])
], CustomersService);
//# sourceMappingURL=customers.service.js.map