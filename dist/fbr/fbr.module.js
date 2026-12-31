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
exports.FbrModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const sale_schema_1 = require("../sale/schemas/sale.schema");
const fbr_service_1 = require("./fbr.service");
const branches_module_1 = require("../branches/branches.module");
const decorators_1 = require("../auth/decorators");
const parse_object_id_pipe_1 = require("../common/pipes/parse-object-id.pipe");
const branch_scope_1 = require("../common/branch-scope");
let FbrController = class FbrController {
    fbr;
    constructor(fbr) {
        this.fbr = fbr;
    }
    status(user, branch) {
        return this.fbr.status((0, branch_scope_1.resolveBranch)(user, branch));
    }
    async retryOne(id) {
        await this.fbr.report(id, 'fbr');
        const sale = await this.fbr.report(id, 'fbrCredit');
        return {
            saleNo: sale.saleNo,
            fbr: sale.fbr,
            fbrCredit: sale.fbrCredit ?? null,
        };
    }
    retryAll() {
        return this.fbr.retryAll();
    }
};
__decorate([
    (0, common_1.Get)('status'),
    (0, decorators_1.RequirePermissions)('fbr.manage'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('branch')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], FbrController.prototype, "status", null);
__decorate([
    (0, common_1.Post)('sales/:id/retry'),
    (0, decorators_1.RequirePermissions)('sale.create'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], FbrController.prototype, "retryOne", null);
__decorate([
    (0, common_1.Post)('retry-all'),
    (0, decorators_1.RequirePermissions)('fbr.manage'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], FbrController.prototype, "retryAll", null);
FbrController = __decorate([
    (0, common_1.Controller)('fbr'),
    __metadata("design:paramtypes", [fbr_service_1.FbrService])
], FbrController);
let FbrModule = class FbrModule {
};
exports.FbrModule = FbrModule;
exports.FbrModule = FbrModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([{ name: sale_schema_1.Sale.name, schema: sale_schema_1.SaleSchema }]),
            branches_module_1.BranchesModule,
        ],
        controllers: [FbrController],
        providers: [fbr_service_1.FbrService],
        exports: [fbr_service_1.FbrService],
    })
], FbrModule);
//# sourceMappingURL=fbr.module.js.map