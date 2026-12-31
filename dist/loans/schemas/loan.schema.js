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
exports.LoanSchema = exports.Loan = exports.Repayment = exports.LoanStatus = exports.LoanType = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
var LoanType;
(function (LoanType) {
    LoanType["Loan"] = "loan";
    LoanType["Advance"] = "advance";
})(LoanType || (exports.LoanType = LoanType = {}));
var LoanStatus;
(function (LoanStatus) {
    LoanStatus["Active"] = "active";
    LoanStatus["Closed"] = "closed";
})(LoanStatus || (exports.LoanStatus = LoanStatus = {}));
let Repayment = class Repayment {
    amount;
    date;
    source;
    payslip;
    note;
};
exports.Repayment = Repayment;
__decorate([
    (0, mongoose_1.Prop)({ required: true, min: 0.01 }),
    __metadata("design:type", Number)
], Repayment.prototype, "amount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: () => new Date() }),
    __metadata("design:type", Date)
], Repayment.prototype, "date", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: ['payroll', 'manual'], required: true }),
    __metadata("design:type", String)
], Repayment.prototype, "source", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'Payslip' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Repayment.prototype, "payslip", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true }),
    __metadata("design:type", String)
], Repayment.prototype, "note", void 0);
exports.Repayment = Repayment = __decorate([
    (0, mongoose_1.Schema)({ _id: true, timestamps: false })
], Repayment);
let Loan = class Loan {
    loanNo;
    type;
    employee;
    branch;
    amount;
    installmentAmount;
    repaid;
    status;
    date;
    reason;
    repayments;
    createdBy;
};
exports.Loan = Loan;
__decorate([
    (0, mongoose_1.Prop)({ required: true, unique: true }),
    __metadata("design:type", String)
], Loan.prototype, "loanNo", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: String, enum: LoanType, required: true, index: true }),
    __metadata("design:type", String)
], Loan.prototype, "type", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Schema.Types.ObjectId,
        ref: 'Employee',
        required: true,
        index: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Loan.prototype, "employee", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Schema.Types.ObjectId,
        ref: 'Branch',
        required: true,
        index: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Loan.prototype, "branch", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, min: 1 }),
    __metadata("design:type", Number)
], Loan.prototype, "amount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, min: 1 }),
    __metadata("design:type", Number)
], Loan.prototype, "installmentAmount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, min: 0, default: 0 }),
    __metadata("design:type", Number)
], Loan.prototype, "repaid", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: String,
        enum: LoanStatus,
        default: LoanStatus.Active,
        index: true,
    }),
    __metadata("design:type", String)
], Loan.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: () => new Date() }),
    __metadata("design:type", Date)
], Loan.prototype, "date", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true }),
    __metadata("design:type", String)
], Loan.prototype, "reason", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [mongoose_1.SchemaFactory.createForClass(Repayment)], default: [] }),
    __metadata("design:type", Array)
], Loan.prototype, "repayments", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'User' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Loan.prototype, "createdBy", void 0);
exports.Loan = Loan = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], Loan);
exports.LoanSchema = mongoose_1.SchemaFactory.createForClass(Loan);
exports.LoanSchema.virtual('remaining').get(function () {
    return Math.round((this.amount - this.repaid) * 100) / 100;
});
exports.LoanSchema.set('toJSON', { virtuals: true });
//# sourceMappingURL=loan.schema.js.map