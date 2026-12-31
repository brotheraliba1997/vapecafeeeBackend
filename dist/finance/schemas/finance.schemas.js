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
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillSchema = exports.Bill = exports.BillStatus = exports.BillType = exports.RecurringExpenseSchema = exports.RecurringExpense = exports.Frequency = exports.TransactionSchema = exports.Transaction = exports.TxnSource = exports.FinanceCategorySchema = exports.FinanceCategory = exports.PaymentMethod = exports.TxnType = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
var TxnType;
(function (TxnType) {
    TxnType["Expense"] = "expense";
    TxnType["Income"] = "income";
})(TxnType || (exports.TxnType = TxnType = {}));
var PaymentMethod;
(function (PaymentMethod) {
    PaymentMethod["Cash"] = "cash";
    PaymentMethod["Bank"] = "bank";
    PaymentMethod["Card"] = "card";
    PaymentMethod["Other"] = "other";
})(PaymentMethod || (exports.PaymentMethod = PaymentMethod = {}));
let FinanceCategory = class FinanceCategory {
    name;
    type;
    isActive;
};
exports.FinanceCategory = FinanceCategory;
__decorate([
    (0, mongoose_1.Prop)({ required: true, trim: true }),
    __metadata("design:type", String)
], FinanceCategory.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: TxnType, required: true }),
    __metadata("design:type", String)
], FinanceCategory.prototype, "type", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: true }),
    __metadata("design:type", Boolean)
], FinanceCategory.prototype, "isActive", void 0);
exports.FinanceCategory = FinanceCategory = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], FinanceCategory);
exports.FinanceCategorySchema = mongoose_1.SchemaFactory.createForClass(FinanceCategory);
exports.FinanceCategorySchema.index({ name: 1, type: 1 }, { unique: true });
var TxnSource;
(function (TxnSource) {
    TxnSource["Manual"] = "manual";
    TxnSource["Recurring"] = "recurring";
    TxnSource["Bill"] = "bill";
    TxnSource["Partner"] = "partner";
})(TxnSource || (exports.TxnSource = TxnSource = {}));
let Transaction = class Transaction {
    txnNo;
    type;
    category;
    branch;
    amount;
    date;
    paymentMethod;
    description;
    reference;
    source;
    recurringExpense;
    periodDate;
    bill;
    createdBy;
};
exports.Transaction = Transaction;
__decorate([
    (0, mongoose_1.Prop)({ required: true, unique: true }),
    __metadata("design:type", String)
], Transaction.prototype, "txnNo", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: TxnType, required: true, index: true }),
    __metadata("design:type", String)
], Transaction.prototype, "type", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Schema.Types.ObjectId,
        ref: FinanceCategory.name,
        required: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Transaction.prototype, "category", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Schema.Types.ObjectId,
        ref: 'Branch',
        required: true,
        index: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Transaction.prototype, "branch", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, min: 0.01 }),
    __metadata("design:type", Number)
], Transaction.prototype, "amount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, index: true }),
    __metadata("design:type", Date)
], Transaction.prototype, "date", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: PaymentMethod, default: PaymentMethod.Cash }),
    __metadata("design:type", String)
], Transaction.prototype, "paymentMethod", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true }),
    __metadata("design:type", String)
], Transaction.prototype, "description", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true }),
    __metadata("design:type", String)
], Transaction.prototype, "reference", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: TxnSource, default: TxnSource.Manual }),
    __metadata("design:type", String)
], Transaction.prototype, "source", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'RecurringExpense' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Transaction.prototype, "recurringExpense", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], Transaction.prototype, "periodDate", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'Bill' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Transaction.prototype, "bill", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'User' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Transaction.prototype, "createdBy", void 0);
exports.Transaction = Transaction = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], Transaction);
exports.TransactionSchema = mongoose_1.SchemaFactory.createForClass(Transaction);
exports.TransactionSchema.index({ recurringExpense: 1, periodDate: 1 }, {
    unique: true,
    partialFilterExpression: { recurringExpense: { $type: 'objectId' } },
});
var Frequency;
(function (Frequency) {
    Frequency["Daily"] = "daily";
    Frequency["Weekly"] = "weekly";
    Frequency["Monthly"] = "monthly";
    Frequency["Yearly"] = "yearly";
})(Frequency || (exports.Frequency = Frequency = {}));
let RecurringExpense = class RecurringExpense {
    name;
    category;
    branch;
    amount;
    frequency;
    startDate;
    endDate;
    nextRunDate;
    lastRunAt;
    paymentMethod;
    description;
    isActive;
    createdBy;
};
exports.RecurringExpense = RecurringExpense;
__decorate([
    (0, mongoose_1.Prop)({ required: true, trim: true }),
    __metadata("design:type", String)
], RecurringExpense.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Schema.Types.ObjectId,
        ref: FinanceCategory.name,
        required: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], RecurringExpense.prototype, "category", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Schema.Types.ObjectId,
        ref: 'Branch',
        required: true,
        index: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], RecurringExpense.prototype, "branch", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, min: 0.01 }),
    __metadata("design:type", Number)
], RecurringExpense.prototype, "amount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: Frequency, required: true }),
    __metadata("design:type", String)
], RecurringExpense.prototype, "frequency", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Date)
], RecurringExpense.prototype, "startDate", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], RecurringExpense.prototype, "endDate", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, index: true }),
    __metadata("design:type", Date)
], RecurringExpense.prototype, "nextRunDate", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], RecurringExpense.prototype, "lastRunAt", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: PaymentMethod, default: PaymentMethod.Cash }),
    __metadata("design:type", String)
], RecurringExpense.prototype, "paymentMethod", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true }),
    __metadata("design:type", String)
], RecurringExpense.prototype, "description", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: true }),
    __metadata("design:type", Boolean)
], RecurringExpense.prototype, "isActive", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'User' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], RecurringExpense.prototype, "createdBy", void 0);
exports.RecurringExpense = RecurringExpense = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], RecurringExpense);
exports.RecurringExpenseSchema = mongoose_1.SchemaFactory.createForClass(RecurringExpense);
var BillType;
(function (BillType) {
    BillType["Electricity"] = "electricity";
    BillType["Gas"] = "gas";
    BillType["Water"] = "water";
    BillType["Internet"] = "internet";
    BillType["Phone"] = "phone";
    BillType["Rent"] = "rent";
    BillType["Other"] = "other";
})(BillType || (exports.BillType = BillType = {}));
var BillStatus;
(function (BillStatus) {
    BillStatus["Unpaid"] = "unpaid";
    BillStatus["Paid"] = "paid";
})(BillStatus || (exports.BillStatus = BillStatus = {}));
let Bill = class Bill {
    billNo;
    branch;
    billType;
    provider;
    accountNumber;
    billingMonth;
    amount;
    dueDate;
    isPrepaid;
    units;
    token;
    status;
    paidDate;
    paymentMethod;
    transaction;
    note;
    createdBy;
};
exports.Bill = Bill;
__decorate([
    (0, mongoose_1.Prop)({ required: true, unique: true }),
    __metadata("design:type", String)
], Bill.prototype, "billNo", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Schema.Types.ObjectId,
        ref: 'Branch',
        required: true,
        index: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Bill.prototype, "branch", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: BillType, required: true, index: true }),
    __metadata("design:type", String)
], Bill.prototype, "billType", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true }),
    __metadata("design:type", String)
], Bill.prototype, "provider", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true }),
    __metadata("design:type", String)
], Bill.prototype, "accountNumber", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Bill.prototype, "billingMonth", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, min: 0.01 }),
    __metadata("design:type", Number)
], Bill.prototype, "amount", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], Bill.prototype, "dueDate", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: false }),
    __metadata("design:type", Boolean)
], Bill.prototype, "isPrepaid", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0 }),
    __metadata("design:type", Number)
], Bill.prototype, "units", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true }),
    __metadata("design:type", String)
], Bill.prototype, "token", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: String,
        enum: BillStatus,
        default: BillStatus.Unpaid,
        index: true,
    }),
    __metadata("design:type", String)
], Bill.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], Bill.prototype, "paidDate", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: PaymentMethod }),
    __metadata("design:type", String)
], Bill.prototype, "paymentMethod", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: Transaction.name }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Bill.prototype, "transaction", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true }),
    __metadata("design:type", String)
], Bill.prototype, "note", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'User' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Bill.prototype, "createdBy", void 0);
exports.Bill = Bill = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], Bill);
exports.BillSchema = mongoose_1.SchemaFactory.createForClass(Bill);
//# sourceMappingURL=finance.schemas.js.map