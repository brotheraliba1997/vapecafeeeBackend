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
exports.PaymentMethodsModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const payment_method_schema_1 = require("./payment-method.schema");
const payment_methods_service_1 = require("./payment-methods.service");
const decorators_1 = require("../auth/decorators");
const parse_object_id_pipe_1 = require("../common/pipes/parse-object-id.pipe");
let PaymentMethodsController = class PaymentMethodsController {
    methods;
    constructor(methods) {
        this.methods = methods;
    }
    create(dto) {
        return this.methods.create(dto);
    }
    findAll(active) {
        return this.methods.findAll(active);
    }
    update(id, dto) {
        return this.methods.update(id, dto);
    }
};
__decorate([
    (0, common_1.Post)(),
    (0, decorators_1.RequirePermissions)('payment.manage'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [payment_methods_service_1.CreatePaymentMethodDto]),
    __metadata("design:returntype", void 0)
], PaymentMethodsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('active')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PaymentMethodsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, decorators_1.RequirePermissions)('payment.manage'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, payment_methods_service_1.UpdatePaymentMethodDto]),
    __metadata("design:returntype", void 0)
], PaymentMethodsController.prototype, "update", null);
PaymentMethodsController = __decorate([
    (0, common_1.Controller)('payment-methods'),
    __metadata("design:paramtypes", [payment_methods_service_1.PaymentMethodsService])
], PaymentMethodsController);
let PaymentMethodsModule = class PaymentMethodsModule {
};
exports.PaymentMethodsModule = PaymentMethodsModule;
exports.PaymentMethodsModule = PaymentMethodsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: payment_method_schema_1.PaymentMethod.name, schema: payment_method_schema_1.PaymentMethodSchema },
            ]),
        ],
        controllers: [PaymentMethodsController],
        providers: [payment_methods_service_1.PaymentMethodsService],
        exports: [payment_methods_service_1.PaymentMethodsService],
    })
], PaymentMethodsModule);
//# sourceMappingURL=payment-methods.module.js.map