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
exports.ExcelController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const excel_service_1 = require("./excel.service");
const decorators_1 = require("../auth/decorators");
const branch_scope_1 = require("../common/branch-scope");
const upload = (0, platform_express_1.FileInterceptor)('file', {
    limits: { fileSize: 5 * 1024 * 1024 },
});
let ExcelController = class ExcelController {
    excel;
    constructor(excel) {
        this.excel = excel;
    }
    productTemplate(withProducts) {
        return this.excel.productTemplate(withProducts === 'true');
    }
    importProducts(file, user, branch, dryRun) {
        return this.excel.importProducts(file, (0, branch_scope_1.resolveBranch)(user, branch), dryRun === 'true');
    }
    serialTemplate() {
        return this.excel.serialTemplate();
    }
    importSerials(file, user, branch, dryRun) {
        return this.excel.importSerials(file, (0, branch_scope_1.requireBranch)(user, branch), user.id, dryRun === 'true');
    }
    stockCountSheet(user, branch) {
        return this.excel.stockCountSheet((0, branch_scope_1.requireBranch)(user, branch));
    }
    importStockCount(file, user, branch, note) {
        return this.excel.importStockCount(file, (0, branch_scope_1.requireBranch)(user, branch), user.id, note);
    }
    exportStock(user, branch) {
        return this.excel.exportStock((0, branch_scope_1.resolveBranch)(user, branch));
    }
    exportSales(user, branch, from, to) {
        return this.excel.exportSales({
            branch: (0, branch_scope_1.resolveBranch)(user, branch),
            from,
            to,
        });
    }
    exportPayroll(user, month, branch) {
        if (!month || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
            throw new common_1.BadRequestException('"month" is required, like 2026-12');
        }
        return this.excel.exportPayroll(month, (0, branch_scope_1.resolveBranch)(user, branch));
    }
    exportProfitLoss(user, branch, from, to) {
        return this.excel.exportProfitLoss({
            branch: (0, branch_scope_1.resolveBranch)(user, branch),
            from,
            to,
        });
    }
};
exports.ExcelController = ExcelController;
__decorate([
    (0, common_1.Get)('products/template'),
    (0, decorators_1.RequirePermissions)('inventory.read'),
    __param(0, (0, common_1.Query)('withProducts')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], ExcelController.prototype, "productTemplate", null);
__decorate([
    (0, common_1.Post)('products/import'),
    (0, decorators_1.RequirePermissions)('inventory.create', 'inventory.update'),
    (0, common_1.UseInterceptors)(upload),
    __param(0, (0, common_1.UploadedFile)()),
    __param(1, (0, decorators_1.CurrentUser)()),
    __param(2, (0, common_1.Query)('branch')),
    __param(3, (0, common_1.Query)('dryRun')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String, String]),
    __metadata("design:returntype", void 0)
], ExcelController.prototype, "importProducts", null);
__decorate([
    (0, common_1.Get)('machines/template'),
    (0, decorators_1.RequirePermissions)('inventory.read'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], ExcelController.prototype, "serialTemplate", null);
__decorate([
    (0, common_1.Post)('machines/import'),
    (0, decorators_1.RequirePermissions)('inventory.create'),
    (0, common_1.UseInterceptors)(upload),
    __param(0, (0, common_1.UploadedFile)()),
    __param(1, (0, decorators_1.CurrentUser)()),
    __param(2, (0, common_1.Query)('branch')),
    __param(3, (0, common_1.Query)('dryRun')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String, String]),
    __metadata("design:returntype", void 0)
], ExcelController.prototype, "importSerials", null);
__decorate([
    (0, common_1.Get)('stock-count/sheet'),
    (0, decorators_1.RequirePermissions)('stock.count'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('branch')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], ExcelController.prototype, "stockCountSheet", null);
__decorate([
    (0, common_1.Post)('stock-count/import'),
    (0, decorators_1.RequirePermissions)('stock.count'),
    (0, common_1.UseInterceptors)(upload),
    __param(0, (0, common_1.UploadedFile)()),
    __param(1, (0, decorators_1.CurrentUser)()),
    __param(2, (0, common_1.Query)('branch')),
    __param(3, (0, common_1.Query)('note')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String, String]),
    __metadata("design:returntype", void 0)
], ExcelController.prototype, "importStockCount", null);
__decorate([
    (0, common_1.Get)('export/stock'),
    (0, decorators_1.RequirePermissions)('inventory.read'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('branch')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], ExcelController.prototype, "exportStock", null);
__decorate([
    (0, common_1.Get)('export/sales'),
    (0, decorators_1.RequirePermissions)('sale.read'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('branch')),
    __param(2, (0, common_1.Query)('from')),
    __param(3, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", void 0)
], ExcelController.prototype, "exportSales", null);
__decorate([
    (0, common_1.Get)('export/payroll'),
    (0, decorators_1.RequirePermissions)('payroll.read'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('month')),
    __param(2, (0, common_1.Query)('branch')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", void 0)
], ExcelController.prototype, "exportPayroll", null);
__decorate([
    (0, common_1.Get)('export/profit-loss'),
    (0, decorators_1.RequirePermissions)('finance.report'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('branch')),
    __param(2, (0, common_1.Query)('from')),
    __param(3, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", void 0)
], ExcelController.prototype, "exportProfitLoss", null);
exports.ExcelController = ExcelController = __decorate([
    (0, common_1.Controller)('excel'),
    __metadata("design:paramtypes", [excel_service_1.ExcelService])
], ExcelController);
//# sourceMappingURL=excel.controller.js.map