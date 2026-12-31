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
exports.LeavesController = void 0;
const common_1 = require("@nestjs/common");
const leaves_service_1 = require("./leaves.service");
const leave_dto_1 = require("./dto/leave.dto");
const decorators_1 = require("../auth/decorators");
const has_permission_1 = require("../auth/has-permission");
const parse_object_id_pipe_1 = require("../common/pipes/parse-object-id.pipe");
let LeavesController = class LeavesController {
    leaves;
    constructor(leaves) {
        this.leaves = leaves;
    }
    createType(dto) {
        return this.leaves.createType(dto);
    }
    findTypes() {
        return this.leaves.findTypes();
    }
    updateType(id, dto) {
        return this.leaves.updateType(id, dto);
    }
    apply(dto, user) {
        return this.leaves.apply(dto, user, (0, has_permission_1.hasPermission)(user, 'leave.manage'));
    }
    findAll(user, status, employee, branch, year) {
        return this.leaves.findAll({ status, employee, branch, year }, user, (0, has_permission_1.hasPermission)(user, 'leave.read'));
    }
    balance(user, employee, year) {
        return this.leaves.balance(employee, year ?? new Date().getUTCFullYear(), user, (0, has_permission_1.hasPermission)(user, 'leave.read'));
    }
    findOne(id, user) {
        return this.leaves.findOne(id, user, (0, has_permission_1.hasPermission)(user, 'leave.read'));
    }
    review(id, dto, user) {
        return this.leaves.review(id, dto, user);
    }
    cancel(id, user) {
        return this.leaves.cancel(id, user, (0, has_permission_1.hasPermission)(user, 'leave.manage'));
    }
};
exports.LeavesController = LeavesController;
__decorate([
    (0, common_1.Post)('types'),
    (0, decorators_1.RequirePermissions)('leave.manage'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [leave_dto_1.CreateLeaveTypeDto]),
    __metadata("design:returntype", void 0)
], LeavesController.prototype, "createType", null);
__decorate([
    (0, common_1.Get)('types'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], LeavesController.prototype, "findTypes", null);
__decorate([
    (0, common_1.Patch)('types/:id'),
    (0, decorators_1.RequirePermissions)('leave.manage'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, leave_dto_1.UpdateLeaveTypeDto]),
    __metadata("design:returntype", void 0)
], LeavesController.prototype, "updateType", null);
__decorate([
    (0, common_1.Post)(),
    (0, decorators_1.RequirePermissions)('leave.apply'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [leave_dto_1.ApplyLeaveDto, Object]),
    __metadata("design:returntype", void 0)
], LeavesController.prototype, "apply", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('status')),
    __param(2, (0, common_1.Query)('employee')),
    __param(3, (0, common_1.Query)('branch')),
    __param(4, (0, common_1.Query)('year')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String]),
    __metadata("design:returntype", void 0)
], LeavesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)('balance'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('employee')),
    __param(2, (0, common_1.Query)('year', new common_1.ParseIntPipe({ optional: true }))),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Number]),
    __metadata("design:returntype", void 0)
], LeavesController.prototype, "balance", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], LeavesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id/review'),
    (0, decorators_1.RequirePermissions)('leave.manage'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, leave_dto_1.ReviewLeaveDto, Object]),
    __metadata("design:returntype", void 0)
], LeavesController.prototype, "review", null);
__decorate([
    (0, common_1.Patch)(':id/cancel'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], LeavesController.prototype, "cancel", null);
exports.LeavesController = LeavesController = __decorate([
    (0, common_1.Controller)('leaves'),
    __metadata("design:paramtypes", [leaves_service_1.LeavesService])
], LeavesController);
//# sourceMappingURL=leaves.controller.js.map