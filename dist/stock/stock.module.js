"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StockModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const stock_transfer_schema_1 = require("./schemas/stock-transfer.schema");
const stock_count_schema_1 = require("./schemas/stock-count.schema");
const stock_service_1 = require("./stock.service");
const stock_controller_1 = require("./stock.controller");
const inventory_module_1 = require("../inventory/inventory.module");
const branches_module_1 = require("../branches/branches.module");
const counter_service_1 = require("../common/counter.service");
let StockModule = class StockModule {
};
exports.StockModule = StockModule;
exports.StockModule = StockModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: stock_transfer_schema_1.StockTransfer.name, schema: stock_transfer_schema_1.StockTransferSchema },
                { name: stock_count_schema_1.StockCount.name, schema: stock_count_schema_1.StockCountSchema },
            ]),
            inventory_module_1.InventoryModule,
            branches_module_1.BranchesModule,
            counter_service_1.CounterModule,
        ],
        controllers: [stock_controller_1.StockController],
        providers: [stock_service_1.StockService],
        exports: [stock_service_1.StockService],
    })
], StockModule);
//# sourceMappingURL=stock.module.js.map