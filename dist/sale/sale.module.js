"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SaleModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const sale_schema_1 = require("./schemas/sale.schema");
const sale_service_1 = require("./sale.service");
const sale_controller_1 = require("./sale.controller");
const invoice_service_1 = require("./invoice.service");
const inventory_module_1 = require("../inventory/inventory.module");
const branches_module_1 = require("../branches/branches.module");
const counter_service_1 = require("../common/counter.service");
const offers_module_1 = require("../offers/offers.module");
const payment_methods_module_1 = require("../payment-methods/payment-methods.module");
const customers_module_1 = require("../customers/customers.module");
const fbr_module_1 = require("../fbr/fbr.module");
let SaleModule = class SaleModule {
};
exports.SaleModule = SaleModule;
exports.SaleModule = SaleModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([{ name: sale_schema_1.Sale.name, schema: sale_schema_1.SaleSchema }]),
            inventory_module_1.InventoryModule,
            branches_module_1.BranchesModule,
            counter_service_1.CounterModule,
            offers_module_1.OffersModule,
            payment_methods_module_1.PaymentMethodsModule,
            customers_module_1.CustomersModule,
            fbr_module_1.FbrModule,
        ],
        controllers: [sale_controller_1.SaleController],
        providers: [sale_service_1.SaleService, invoice_service_1.InvoiceService],
        exports: [sale_service_1.SaleService],
    })
], SaleModule);
//# sourceMappingURL=sale.module.js.map