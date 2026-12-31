"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const mongoose_1 = require("@nestjs/mongoose");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const auth_module_1 = require("./auth/auth.module");
const branches_module_1 = require("./branches/branches.module");
const stock_module_1 = require("./stock/stock.module");
const employees_module_1 = require("./employees/employees.module");
const leaves_module_1 = require("./leaves/leaves.module");
const loans_module_1 = require("./loans/loans.module");
const payroll_module_1 = require("./payroll/payroll.module");
const finance_module_1 = require("./finance/finance.module");
const excel_module_1 = require("./excel/excel.module");
const partners_module_1 = require("./partners/partners.module");
const payment_methods_module_1 = require("./payment-methods/payment-methods.module");
const customers_module_1 = require("./customers/customers.module");
const fbr_module_1 = require("./fbr/fbr.module");
const day_closing_module_1 = require("./day-closing/day-closing.module");
const categories_module_1 = require("./categories/categories.module");
const offers_module_1 = require("./offers/offers.module");
const inventory_module_1 = require("./inventory/inventory.module");
const purchase_module_1 = require("./purchase/purchase.module");
const sale_module_1 = require("./sale/sale.module");
const attendance_module_1 = require("./attendance/attendance.module");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({ isGlobal: true }),
            mongoose_1.MongooseModule.forRootAsync({
                inject: [config_1.ConfigService],
                useFactory: (config) => ({
                    uri: config.get('MONGODB_URI', 'mongodb://127.0.0.1:27017'),
                    dbName: config.get('MONGODB_DB_NAME', 'vafecafe'),
                }),
            }),
            auth_module_1.AuthModule,
            branches_module_1.BranchesModule,
            stock_module_1.StockModule,
            employees_module_1.EmployeesModule,
            leaves_module_1.LeavesModule,
            loans_module_1.LoansModule,
            payroll_module_1.PayrollModule,
            finance_module_1.FinanceModule,
            excel_module_1.ExcelModule,
            partners_module_1.PartnersModule,
            payment_methods_module_1.PaymentMethodsModule,
            customers_module_1.CustomersModule,
            fbr_module_1.FbrModule,
            day_closing_module_1.DayClosingModule,
            categories_module_1.CategoriesModule,
            offers_module_1.OffersModule,
            inventory_module_1.InventoryModule,
            purchase_module_1.PurchaseModule,
            sale_module_1.SaleModule,
            attendance_module_1.AttendanceModule,
        ],
        controllers: [app_controller_1.AppController],
        providers: [app_service_1.AppService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map