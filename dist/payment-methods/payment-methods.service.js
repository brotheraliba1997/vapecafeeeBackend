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
exports.PaymentMethodsService = exports.UpdatePaymentMethodDto = exports.CreatePaymentMethodDto = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const mapped_types_1 = require("@nestjs/mapped-types");
const class_validator_1 = require("class-validator");
const payment_method_schema_1 = require("./payment-method.schema");
class CreatePaymentMethodDto {
    name;
    kind;
    fbrPaymentMode;
    requiresReference;
    accountDetails;
    sortOrder;
    isActive;
}
exports.CreatePaymentMethodDto = CreatePaymentMethodDto;
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsNotEmpty)(),
    __metadata("design:type", String)
], CreatePaymentMethodDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(payment_method_schema_1.PaymentKind),
    __metadata("design:type", String)
], CreatePaymentMethodDto.prototype, "kind", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    (0, class_validator_1.Max)(6),
    __metadata("design:type", Number)
], CreatePaymentMethodDto.prototype, "fbrPaymentMode", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreatePaymentMethodDto.prototype, "requiresReference", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreatePaymentMethodDto.prototype, "accountDetails", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsInt)(),
    __metadata("design:type", Number)
], CreatePaymentMethodDto.prototype, "sortOrder", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreatePaymentMethodDto.prototype, "isActive", void 0);
class UpdatePaymentMethodDto extends (0, mapped_types_1.PartialType)(CreatePaymentMethodDto) {
}
exports.UpdatePaymentMethodDto = UpdatePaymentMethodDto;
const DEFAULTS = [
    { name: 'Cash', kind: payment_method_schema_1.PaymentKind.Cash, sortOrder: 1 },
    {
        name: 'Card',
        kind: payment_method_schema_1.PaymentKind.Card,
        requiresReference: true,
        sortOrder: 2,
    },
    {
        name: 'Bank Transfer',
        kind: payment_method_schema_1.PaymentKind.Bank,
        requiresReference: true,
        sortOrder: 3,
    },
    {
        name: 'JazzCash',
        kind: payment_method_schema_1.PaymentKind.Wallet,
        requiresReference: true,
        sortOrder: 4,
    },
    {
        name: 'EasyPaisa',
        kind: payment_method_schema_1.PaymentKind.Wallet,
        requiresReference: true,
        sortOrder: 5,
    },
    { name: 'Udhaar (Credit)', kind: payment_method_schema_1.PaymentKind.Credit, sortOrder: 6 },
];
let PaymentMethodsService = class PaymentMethodsService {
    model;
    constructor(model) {
        this.model = model;
    }
    async onModuleInit() {
        if ((await this.model.estimatedDocumentCount()) > 0)
            return;
        await this.model.insertMany(DEFAULTS.map((d) => ({
            ...d,
            fbrPaymentMode: payment_method_schema_1.FBR_MODE_FOR_KIND[d.kind],
        })));
    }
    async create(dto) {
        try {
            return await this.model.create({
                ...dto,
                fbrPaymentMode: dto.fbrPaymentMode ?? payment_method_schema_1.FBR_MODE_FOR_KIND[dto.kind],
            });
        }
        catch (err) {
            throw mapDuplicate(err);
        }
    }
    findAll(active) {
        const filter = active === 'true' ? { isActive: true } : {};
        return this.model.find(filter).sort({ sortOrder: 1, name: 1 }).exec();
    }
    async findOne(id) {
        const m = await this.model.findById(id).exec();
        if (!m)
            throw new common_1.NotFoundException(`Payment method ${id} not found`);
        return m;
    }
    async resolveForSale(id) {
        const m = id
            ? await this.model.findById(id).exec()
            : await this.model
                .findOne({ kind: payment_method_schema_1.PaymentKind.Cash, isActive: true })
                .sort({ sortOrder: 1 })
                .exec();
        if (!m)
            throw new common_1.NotFoundException('Payment method not found');
        if (!m.isActive) {
            throw new common_1.BadRequestException(`Payment method "${m.name}" is inactive`);
        }
        return m;
    }
    async update(id, dto) {
        try {
            const m = await this.model
                .findByIdAndUpdate(id, dto, { new: true, runValidators: true })
                .exec();
            if (!m)
                throw new common_1.NotFoundException(`Payment method ${id} not found`);
            return m;
        }
        catch (err) {
            throw mapDuplicate(err);
        }
    }
};
exports.PaymentMethodsService = PaymentMethodsService;
exports.PaymentMethodsService = PaymentMethodsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(payment_method_schema_1.PaymentMethod.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], PaymentMethodsService);
function mapDuplicate(err) {
    if (err?.code === 11000) {
        return new common_1.ConflictException('A payment method with this name exists');
    }
    return err;
}
//# sourceMappingURL=payment-methods.service.js.map