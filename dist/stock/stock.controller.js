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
exports.StockController = void 0;
const common_1 = require("@nestjs/common");
const stock_service_1 = require("./stock.service");
const stock_dto_1 = require("./dto/stock.dto");
const decorators_1 = require("../auth/decorators");
const parse_object_id_pipe_1 = require("../common/pipes/parse-object-id.pipe");
const branch_scope_1 = require("../common/branch-scope");
let StockController = class StockController {
    stock;
    constructor(stock) {
        this.stock = stock;
    }
    createTransfer(dto, user) {
        return this.stock.createTransfer(dto, (0, branch_scope_1.requireBranch)(user, dto.fromBranch), user.id);
    }
    findTransfers(user, branch, from, to) {
        return this.stock.findTransfers({
            branch: (0, branch_scope_1.resolveBranch)(user, branch),
            from,
            to,
        });
    }
    findTransfer(id, user) {
        return this.stock.findTransfer(id, { branch: (0, branch_scope_1.resolveBranch)(user) });
    }
    cancelTransfer(id, user) {
        return this.stock.cancelTransfer(id, { branch: (0, branch_scope_1.resolveBranch)(user) });
    }
    createCount(dto, user) {
        return this.stock.createCount(dto, (0, branch_scope_1.requireBranch)(user, dto.branch), user.id);
    }
    findCounts(user, branch, from, to) {
        return this.stock.findCounts({
            branch: (0, branch_scope_1.resolveBranch)(user, branch),
            from,
            to,
        });
    }
    shortage(user, branch, from, to) {
        return this.stock.shortageSummary({
            branch: (0, branch_scope_1.resolveBranch)(user, branch),
            from,
            to,
        });
    }
    findCount(id, user) {
        return this.stock.findCount(id, { branch: (0, branch_scope_1.resolveBranch)(user) });
    }
};
exports.StockController = StockController;
__decorate([
    (0, common_1.Post)('transfers'),
    (0, decorators_1.RequirePermissions)('stock.transfer'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [stock_dto_1.CreateTransferDto, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "createTransfer", null);
__decorate([
    (0, common_1.Get)('transfers'),
    (0, decorators_1.RequirePermissions)('stock.read'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('branch')),
    __param(2, (0, common_1.Query)('from')),
    __param(3, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "findTransfers", null);
__decorate([
    (0, common_1.Get)('transfers/:id'),
    (0, decorators_1.RequirePermissions)('stock.read'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "findTransfer", null);
__decorate([
    (0, common_1.Delete)('transfers/:id'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermissions)('stock.transfer'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "cancelTransfer", null);
__decorate([
    (0, common_1.Post)('counts'),
    (0, decorators_1.RequirePermissions)('stock.count'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [stock_dto_1.CreateStockCountDto, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "createCount", null);
__decorate([
    (0, common_1.Get)('counts'),
    (0, decorators_1.RequirePermissions)('stock.read'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('branch')),
    __param(2, (0, common_1.Query)('from')),
    __param(3, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "findCounts", null);
__decorate([
    (0, common_1.Get)('shortage'),
    (0, decorators_1.RequirePermissions)('stock.report'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('branch')),
    __param(2, (0, common_1.Query)('from')),
    __param(3, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "shortage", null);
__decorate([
    (0, common_1.Get)('counts/:id'),
    (0, decorators_1.RequirePermissions)('stock.read'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], StockController.prototype, "findCount", null);
exports.StockController = StockController = __decorate([
    (0, common_1.Controller)('stock'),
    __metadata("design:paramtypes", [stock_service_1.StockService])
], StockController);
//# sourceMappingURL=stock.controller.js.map