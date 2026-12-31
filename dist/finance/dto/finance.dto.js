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
exports.PayBillDto = exports.UpdateBillDto = exports.CreateBillDto = exports.UpdateRecurringDto = exports.CreateRecurringDto = exports.UpdateTransactionDto = exports.CreateTransactionDto = exports.UpdateFinanceCategoryDto = exports.CreateFinanceCategoryDto = void 0;
const mapped_types_1 = require("@nestjs/mapped-types");
const class_validator_1 = require("class-validator");
const finance_schemas_1 = require("../schemas/finance.schemas");
class CreateFinanceCategoryDto {
    name;
    type;
    isActive;
}
exports.CreateFinanceCategoryDto = CreateFinanceCategoryDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateFinanceCategoryDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(finance_schemas_1.TxnType),
    __metadata("design:type", String)
], CreateFinanceCategoryDto.prototype, "type", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateFinanceCategoryDto.prototype, "isActive", void 0);
class UpdateFinanceCategoryDto extends (0, mapped_types_1.PartialType)((0, mapped_types_1.OmitType)(CreateFinanceCategoryDto, ['type'])) {
}
exports.UpdateFinanceCategoryDto = UpdateFinanceCategoryDto;
class CreateTransactionDto {
    type;
    category;
    branch;
    amount;
    date;
    paymentMethod;
    description;
    reference;
}
exports.CreateTransactionDto = CreateTransactionDto;
__decorate([
    (0, class_validator_1.IsEnum)(finance_schemas_1.TxnType),
    __metadata("design:type", String)
], CreateTransactionDto.prototype, "type", void 0);
__decorate([
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], CreateTransactionDto.prototype, "category", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], CreateTransactionDto.prototype, "branch", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0.01),
    __metadata("design:type", Number)
], CreateTransactionDto.prototype, "amount", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateTransactionDto.prototype, "date", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(finance_schemas_1.PaymentMethod),
    __metadata("design:type", String)
], CreateTransactionDto.prototype, "paymentMethod", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTransactionDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateTransactionDto.prototype, "reference", void 0);
class UpdateTransactionDto extends (0, mapped_types_1.PartialType)((0, mapped_types_1.OmitType)(CreateTransactionDto, ['type', 'branch'])) {
}
exports.UpdateTransactionDto = UpdateTransactionDto;
class CreateRecurringDto {
    name;
    category;
    branch;
    amount;
    frequency;
    startDate;
    endDate;
    paymentMethod;
    description;
    isActive;
}
exports.CreateRecurringDto = CreateRecurringDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreateRecurringDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], CreateRecurringDto.prototype, "category", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], CreateRecurringDto.prototype, "branch", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0.01),
    __metadata("design:type", Number)
], CreateRecurringDto.prototype, "amount", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(finance_schemas_1.Frequency),
    __metadata("design:type", String)
], CreateRecurringDto.prototype, "frequency", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateRecurringDto.prototype, "startDate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateRecurringDto.prototype, "endDate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(finance_schemas_1.PaymentMethod),
    __metadata("design:type", String)
], CreateRecurringDto.prototype, "paymentMethod", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateRecurringDto.prototype, "description", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateRecurringDto.prototype, "isActive", void 0);
class UpdateRecurringDto extends (0, mapped_types_1.PartialType)((0, mapped_types_1.OmitType)(CreateRecurringDto, ['frequency', 'startDate', 'branch'])) {
}
exports.UpdateRecurringDto = UpdateRecurringDto;
class CreateBillDto {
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
    paymentMethod;
    paidDate;
    note;
}
exports.CreateBillDto = CreateBillDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], CreateBillDto.prototype, "branch", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(finance_schemas_1.BillType),
    __metadata("design:type", String)
], CreateBillDto.prototype, "billType", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateBillDto.prototype, "provider", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateBillDto.prototype, "accountNumber", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.Matches)(/^\d{4}-(0[1-9]|1[0-2])$/, {
        message: 'billingMonth must look like 2026-12',
    }),
    __metadata("design:type", String)
], CreateBillDto.prototype, "billingMonth", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0.01),
    __metadata("design:type", Number)
], CreateBillDto.prototype, "amount", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateBillDto.prototype, "dueDate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateBillDto.prototype, "isPrepaid", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateBillDto.prototype, "units", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateBillDto.prototype, "token", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(finance_schemas_1.PaymentMethod),
    __metadata("design:type", String)
], CreateBillDto.prototype, "paymentMethod", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], CreateBillDto.prototype, "paidDate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateBillDto.prototype, "note", void 0);
class UpdateBillDto extends (0, mapped_types_1.PartialType)((0, mapped_types_1.OmitType)(CreateBillDto, [
    'branch',
    'isPrepaid',
    'paymentMethod',
    'paidDate',
])) {
}
exports.UpdateBillDto = UpdateBillDto;
class PayBillDto {
    paymentMethod;
    paidDate;
    token;
}
exports.PayBillDto = PayBillDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(finance_schemas_1.PaymentMethod),
    __metadata("design:type", String)
], PayBillDto.prototype, "paymentMethod", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], PayBillDto.prototype, "paidDate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PayBillDto.prototype, "token", void 0);
//# sourceMappingURL=finance.dto.js.map