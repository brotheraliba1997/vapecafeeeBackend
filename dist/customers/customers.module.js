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
exports.CustomersModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const customer_schemas_1 = require("./customer.schemas");
const customer_dto_1 = require("./customer.dto");
const customers_service_1 = require("./customers.service");
const sale_schema_1 = require("../sale/schemas/sale.schema");
const payment_methods_module_1 = require("../payment-methods/payment-methods.module");
const branches_module_1 = require("../branches/branches.module");
const counter_service_1 = require("../common/counter.service");
const decorators_1 = require("../auth/decorators");
const parse_object_id_pipe_1 = require("../common/pipes/parse-object-id.pipe");
const branch_scope_1 = require("../common/branch-scope");
let CustomersController = class CustomersController {
    customers;
    constructor(customers) {
        this.customers = customers;
    }
    create(dto) {
        return this.customers.create(dto);
    }
    findAll(search, withBalance) {
        return this.customers.findAll({ search, withBalance });
    }
    findOne(id) {
        return this.customers.findOneWithBalance(id);
    }
    update(id, dto) {
        return this.customers.update(id, dto);
    }
    ledger(id, from, to) {
        return this.customers.ledger(id, { from, to });
    }
    receive(id, dto, user) {
        return this.customers.receivePayment(id, dto, (0, branch_scope_1.requireBranch)(user, dto.branch), user.id);
    }
    removePayment(paymentId, user) {
        return this.customers.removePayment(paymentId, (0, branch_scope_1.resolveBranch)(user));
    }
};
__decorate([
    (0, common_1.Post)(),
    (0, decorators_1.RequirePermissions)('customer.manage'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [customer_dto_1.CreateCustomerDto]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, decorators_1.RequirePermissions)('customer.read'),
    __param(0, (0, common_1.Query)('search')),
    __param(1, (0, common_1.Query)('withBalance')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, decorators_1.RequirePermissions)('customer.read'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, decorators_1.RequirePermissions)('customer.manage'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, customer_dto_1.UpdateCustomerDto]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "update", null);
__decorate([
    (0, common_1.Get)(':id/ledger'),
    (0, decorators_1.RequirePermissions)('customer.read'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, common_1.Query)('from')),
    __param(2, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "ledger", null);
__decorate([
    (0, common_1.Post)(':id/payments'),
    (0, decorators_1.RequirePermissions)('customer.collect'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, customer_dto_1.ReceivePaymentDto, Object]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "receive", null);
__decorate([
    (0, common_1.Delete)('payments/:paymentId'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermissions)('customer.manage'),
    __param(0, (0, common_1.Param)('paymentId', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], CustomersController.prototype, "removePayment", null);
CustomersController = __decorate([
    (0, common_1.Controller)('customers'),
    __metadata("design:paramtypes", [customers_service_1.CustomersService])
], CustomersController);
let CustomersModule = class CustomersModule {
};
exports.CustomersModule = CustomersModule;
exports.CustomersModule = CustomersModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: customer_schemas_1.Customer.name, schema: customer_schemas_1.CustomerSchema },
                { name: customer_schemas_1.CustomerPayment.name, schema: customer_schemas_1.CustomerPaymentSchema },
                { name: sale_schema_1.Sale.name, schema: sale_schema_1.SaleSchema },
            ]),
            payment_methods_module_1.PaymentMethodsModule,
            branches_module_1.BranchesModule,
            counter_service_1.CounterModule,
        ],
        controllers: [CustomersController],
        providers: [customers_service_1.CustomersService],
        exports: [customers_service_1.CustomersService],
    })
], CustomersModule);
//# sourceMappingURL=customers.module.js.map