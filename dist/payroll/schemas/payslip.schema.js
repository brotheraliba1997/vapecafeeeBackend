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
exports.PayslipSchema = exports.Payslip = exports.LoanDeduction = exports.PayslipStatus = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
var PayslipStatus;
(function (PayslipStatus) {
    PayslipStatus["Draft"] = "draft";
    PayslipStatus["Paid"] = "paid";
})(PayslipStatus || (exports.PayslipStatus = PayslipStatus = {}));
let LoanDeduction = class LoanDeduction {
    loan;
    loanNo;
    type;
    amount;
};
exports.LoanDeduction = LoanDeduction;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Schema.Types.ObjectId, ref: 'Loan', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], LoanDeduction.prototype, "loan", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], LoanDeduction.prototype, "loanNo", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], LoanDeduction.prototype, "type", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, min: 0 }),
    __metadata("design:type", Number)
], LoanDeduction.prototype, "amount", void 0);
exports.LoanDeduction = LoanDeduction = __decorate([
    (0, mongoose_1.Schema)({ _id: false })
], LoanDeduction);
let Payslip = class Payslip {
    employee;
    branch;
    month;
    basicSalary;
    allowance;
    bonus;
    grossSalary;
    unpaidLeaveDays;
    leaveDeduction;
    absentDays;
    halfDays;
    lateCount;
    lateDeductionDays;
    attendanceDeduction;
    daysNotEmployed;
    notEmployedDeduction;
    otherDeduction;
    loanDeductions;
    loanDeductionTotal;
    netSalary;
    status;
    paidAt;
    note;
};
exports.Payslip = Payslip;
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Schema.Types.ObjectId,
        ref: 'Employee',
        required: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Payslip.prototype, "employee", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: mongoose_2.Schema.Types.ObjectId,
        ref: 'Branch',
        required: true,
        index: true,
    }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Payslip.prototype, "branch", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, index: true }),
    __metadata("design:type", String)
], Payslip.prototype, "month", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, min: 0 }),
    __metadata("design:type", Number)
], Payslip.prototype, "basicSalary", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0, default: 0 }),
    __metadata("design:type", Number)
], Payslip.prototype, "allowance", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0, default: 0 }),
    __metadata("design:type", Number)
], Payslip.prototype, "bonus", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, min: 0 }),
    __metadata("design:type", Number)
], Payslip.prototype, "grossSalary", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0, default: 0 }),
    __metadata("design:type", Number)
], Payslip.prototype, "unpaidLeaveDays", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0, default: 0 }),
    __metadata("design:type", Number)
], Payslip.prototype, "leaveDeduction", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0, default: 0 }),
    __metadata("design:type", Number)
], Payslip.prototype, "absentDays", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0, default: 0 }),
    __metadata("design:type", Number)
], Payslip.prototype, "halfDays", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0, default: 0 }),
    __metadata("design:type", Number)
], Payslip.prototype, "lateCount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0, default: 0 }),
    __metadata("design:type", Number)
], Payslip.prototype, "lateDeductionDays", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0, default: 0 }),
    __metadata("design:type", Number)
], Payslip.prototype, "attendanceDeduction", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0, default: 0 }),
    __metadata("design:type", Number)
], Payslip.prototype, "daysNotEmployed", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0, default: 0 }),
    __metadata("design:type", Number)
], Payslip.prototype, "notEmployedDeduction", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0, default: 0 }),
    __metadata("design:type", Number)
], Payslip.prototype, "otherDeduction", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [mongoose_1.SchemaFactory.createForClass(LoanDeduction)], default: [] }),
    __metadata("design:type", Array)
], Payslip.prototype, "loanDeductions", void 0);
__decorate([
    (0, mongoose_1.Prop)({ min: 0, default: 0 }),
    __metadata("design:type", Number)
], Payslip.prototype, "loanDeductionTotal", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, min: 0 }),
    __metadata("design:type", Number)
], Payslip.prototype, "netSalary", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: String,
        enum: PayslipStatus,
        default: PayslipStatus.Draft,
        index: true,
    }),
    __metadata("design:type", String)
], Payslip.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], Payslip.prototype, "paidAt", void 0);
__decorate([
    (0, mongoose_1.Prop)({ trim: true }),
    __metadata("design:type", String)
], Payslip.prototype, "note", void 0);
exports.Payslip = Payslip = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], Payslip);
exports.PayslipSchema = mongoose_1.SchemaFactory.createForClass(Payslip);
exports.PayslipSchema.index({ employee: 1, month: 1 }, { unique: true });
//# sourceMappingURL=payslip.schema.js.map