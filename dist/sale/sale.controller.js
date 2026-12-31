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
exports.SaleController = void 0;
const common_1 = require("@nestjs/common");
const sale_service_1 = require("./sale.service");
const invoice_service_1 = require("./invoice.service");
const create_sale_dto_1 = require("./dto/create-sale.dto");
const update_sale_dto_1 = require("./dto/update-sale.dto");
const parse_object_id_pipe_1 = require("../common/pipes/parse-object-id.pipe");
const decorators_1 = require("../auth/decorators");
const branch_scope_1 = require("../common/branch-scope");
let SaleController = class SaleController {
    saleService;
    invoiceService;
    constructor(saleService, invoiceService) {
        this.saleService = saleService;
        this.invoiceService = invoiceService;
    }
    create(dto, user) {
        return this.saleService.create(dto, (0, branch_scope_1.requireBranch)(user, dto.branch), user.id);
    }
    findAll(user, branch, from, to, customer, includeVoid, fbrStatus) {
        return this.saleService.findAll({
            branch: (0, branch_scope_1.resolveBranch)(user, branch),
            from,
            to,
            customer,
            includeVoid,
            fbrStatus,
        });
    }
    summary(user, branch, from, to) {
        return this.saleService.summary({
            branch: (0, branch_scope_1.resolveBranch)(user, branch),
            from,
            to,
        });
    }
    findOne(id, user) {
        return this.saleService.findOne(id, { branch: (0, branch_scope_1.resolveBranch)(user) });
    }
    async invoice(id, user, download) {
        const sale = await this.saleService.findOne(id, {
            branch: (0, branch_scope_1.resolveBranch)(user),
        });
        const pdf = await this.invoiceService.render(sale);
        return new common_1.StreamableFile(pdf, {
            type: 'application/pdf',
            disposition: `${download === 'true' ? 'attachment' : 'inline'}; filename="${sale.saleNo}.pdf"`,
        });
    }
    update(id, dto, user) {
        return this.saleService.update(id, dto, { branch: (0, branch_scope_1.resolveBranch)(user) });
    }
    void(id, user, reason) {
        return this.saleService.void(id, { branch: (0, branch_scope_1.resolveBranch)(user) }, user.id, reason);
    }
};
exports.SaleController = SaleController;
__decorate([
    (0, common_1.Post)(),
    (0, decorators_1.RequirePermissions)('sale.create'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_sale_dto_1.CreateSaleDto, Object]),
    __metadata("design:returntype", void 0)
], SaleController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, decorators_1.RequirePermissions)('sale.read'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('branch')),
    __param(2, (0, common_1.Query)('from')),
    __param(3, (0, common_1.Query)('to')),
    __param(4, (0, common_1.Query)('customer')),
    __param(5, (0, common_1.Query)('includeVoid')),
    __param(6, (0, common_1.Query)('fbrStatus')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String, String, String]),
    __metadata("design:returntype", void 0)
], SaleController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('summary'),
    (0, decorators_1.RequirePermissions)('sale.summary'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('branch')),
    __param(2, (0, common_1.Query)('from')),
    __param(3, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", void 0)
], SaleController.prototype, "summary", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, decorators_1.RequirePermissions)('sale.read'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], SaleController.prototype, "findOne", null);
__decorate([
    (0, common_1.Get)(':id/invoice'),
    (0, decorators_1.RequirePermissions)('sale.read'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __param(2, (0, common_1.Query)('download')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", Promise)
], SaleController.prototype, "invoice", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, decorators_1.RequirePermissions)('sale.update'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_sale_dto_1.UpdateSaleDto, Object]),
    __metadata("design:returntype", void 0)
], SaleController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, decorators_1.RequirePermissions)('sale.delete'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __param(2, (0, common_1.Query)('reason')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", void 0)
], SaleController.prototype, "void", null);
exports.SaleController = SaleController = __decorate([
    (0, common_1.Controller)('sales'),
    __metadata("design:paramtypes", [sale_service_1.SaleService,
        invoice_service_1.InvoiceService])
], SaleController);
//# sourceMappingURL=sale.controller.js.map