"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FinanceModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const finance_schemas_1 = require("./schemas/finance.schemas");
const sale_schema_1 = require("../sale/schemas/sale.schema");
const payslip_schema_1 = require("../payroll/schemas/payslip.schema");
const finance_service_1 = require("./finance.service");
const recurring_service_1 = require("./recurring.service");
const bills_service_1 = require("./bills.service");
const finance_controller_1 = require("./finance.controller");
const branches_module_1 = require("../branches/branches.module");
const counter_service_1 = require("../common/counter.service");
let FinanceModule = class FinanceModule {
};
exports.FinanceModule = FinanceModule;
exports.FinanceModule = FinanceModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: finance_schemas_1.FinanceCategory.name, schema: finance_schemas_1.FinanceCategorySchema },
                { name: finance_schemas_1.Transaction.name, schema: finance_schemas_1.TransactionSchema },
                { name: finance_schemas_1.RecurringExpense.name, schema: finance_schemas_1.RecurringExpenseSchema },
                { name: finance_schemas_1.Bill.name, schema: finance_schemas_1.BillSchema },
                { name: sale_schema_1.Sale.name, schema: sale_schema_1.SaleSchema },
                { name: payslip_schema_1.Payslip.name, schema: payslip_schema_1.PayslipSchema },
            ]),
            branches_module_1.BranchesModule,
            counter_service_1.CounterModule,
        ],
        controllers: [finance_controller_1.FinanceController],
        providers: [finance_service_1.FinanceService, recurring_service_1.RecurringService, bills_service_1.BillsService],
        exports: [finance_service_1.FinanceService],
    })
], FinanceModule);
//# sourceMappingURL=finance.module.js.map