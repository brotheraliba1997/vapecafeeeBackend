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
exports.SerialsController = void 0;
const common_1 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
const serials_service_1 = require("./serials.service");
const decorators_1 = require("../auth/decorators");
const branch_scope_1 = require("../common/branch-scope");
const parse_object_id_pipe_1 = require("../common/pipes/parse-object-id.pipe");
class RegisterSerialsDto {
    product;
    branch;
    serials;
    note;
}
__decorate([
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], RegisterSerialsDto.prototype, "product", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsMongoId)(),
    __metadata("design:type", String)
], RegisterSerialsDto.prototype, "branch", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayMinSize)(1),
    (0, class_validator_1.ArrayMaxSize)(1000),
    (0, class_validator_1.IsString)({ each: true }),
    (0, class_validator_1.IsNotEmpty)({ each: true }),
    __metadata("design:type", Array)
], RegisterSerialsDto.prototype, "serials", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RegisterSerialsDto.prototype, "note", void 0);
let SerialsController = class SerialsController {
    serials;
    constructor(serials) {
        this.serials = serials;
    }
    register(dto, user) {
        return this.serials.register(dto.serials.map((serial) => ({
            product: dto.product,
            serial,
            note: dto.note,
        })), (0, branch_scope_1.requireBranch)(user, dto.branch), user.id);
    }
    list(user, product, branch, status, search) {
        return this.serials.list({
            product,
            branch: (0, branch_scope_1.resolveBranch)(user, branch),
            status,
            search,
        });
    }
    lookup(serial) {
        return this.serials.lookup(serial);
    }
    remove(id) {
        return this.serials.remove(id);
    }
};
exports.SerialsController = SerialsController;
__decorate([
    (0, common_1.Post)(),
    (0, decorators_1.RequirePermissions)('inventory.create'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [RegisterSerialsDto, Object]),
    __metadata("design:returntype", void 0)
], SerialsController.prototype, "register", null);
__decorate([
    (0, common_1.Get)(),
    (0, decorators_1.RequirePermissions)('inventory.read'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('product')),
    __param(2, (0, common_1.Query)('branch')),
    __param(3, (0, common_1.Query)('status')),
    __param(4, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String]),
    __metadata("design:returntype", void 0)
], SerialsController.prototype, "list", null);
__decorate([
    (0, common_1.Get)(':serial'),
    (0, decorators_1.RequirePermissions)('inventory.read'),
    __param(0, (0, common_1.Param)('serial')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SerialsController.prototype, "lookup", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermissions)('inventory.delete'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SerialsController.prototype, "remove", null);
exports.SerialsController = SerialsController = __decorate([
    (0, common_1.Controller)('serials'),
    __metadata("design:paramtypes", [serials_service_1.SerialsService])
], SerialsController);
//# sourceMappingURL=serials.controller.js.map