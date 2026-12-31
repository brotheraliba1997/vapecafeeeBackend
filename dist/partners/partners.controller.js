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
exports.PartnersController = void 0;
const common_1 = require("@nestjs/common");
const partners_service_1 = require("./partners.service");
const partner_dto_1 = require("./dto/partner.dto");
const decorators_1 = require("../auth/decorators");
const parse_object_id_pipe_1 = require("../common/pipes/parse-object-id.pipe");
const branch_scope_1 = require("../common/branch-scope");
const workbook_1 = require("../excel/workbook");
let PartnersController = class PartnersController {
    partners;
    constructor(partners) {
        this.partners = partners;
    }
    create(dto) {
        return this.partners.createPartner(dto);
    }
    findAll(user, branch) {
        return this.partners.findPartners({ branch: (0, branch_scope_1.resolveBranch)(user, branch) });
    }
    setShareMode(dto, user) {
        (0, branch_scope_1.requireBranch)(user, dto.branch);
        return this.partners.setShareMode(dto);
    }
    addShare(dto, user) {
        (0, branch_scope_1.requireBranch)(user, dto.branch);
        return this.partners.addPartnership(dto);
    }
    branchShares(user, branch) {
        return this.partners.branchShares((0, branch_scope_1.requireBranch)(user, branch));
    }
    updateShare(id, dto) {
        return this.partners.updatePartnership(id, dto);
    }
    createEntry(dto, user) {
        (0, branch_scope_1.requireBranch)(user, dto.branch);
        return this.partners.createEntry(dto, user.id);
    }
    findEntries(user, partner, branch, type, from, to) {
        return this.partners.findEntries({
            branch: (0, branch_scope_1.resolveBranch)(user, branch),
            partner,
            type,
            from,
            to,
        });
    }
    updateEntry(id, dto, user) {
        return this.partners.updateEntry(id, dto, { branch: (0, branch_scope_1.resolveBranch)(user) });
    }
    removeEntry(id, user) {
        return this.partners.removeEntry(id, { branch: (0, branch_scope_1.resolveBranch)(user) });
    }
    distribute(dto, user) {
        (0, branch_scope_1.requireBranch)(user, dto.branch);
        return this.partners.distribute(dto, user.id);
    }
    findDistributions(user, branch) {
        return this.partners.findDistributions({
            branch: (0, branch_scope_1.resolveBranch)(user, branch),
        });
    }
    findDistribution(id, user) {
        return this.partners.findDistribution(id, { branch: (0, branch_scope_1.resolveBranch)(user) });
    }
    removeDistribution(id, user) {
        return this.partners.removeDistribution(id, {
            branch: (0, branch_scope_1.resolveBranch)(user),
        });
    }
    findOne(id) {
        return this.partners.findPartner(id);
    }
    update(id, dto) {
        return this.partners.updatePartner(id, dto);
    }
    statement(id, user, branch, from, to) {
        return this.partners.statement(id, {
            branch: (0, branch_scope_1.resolveBranch)(user, branch),
            from,
            to,
        });
    }
    async statementExcel(id, user, branch, from, to) {
        const s = await this.partners.statement(id, {
            branch: (0, branch_scope_1.resolveBranch)(user, branch),
            from,
            to,
        });
        const rows = [
            {
                date: null,
                entryNo: '',
                branch: '',
                type: 'Opening balance',
                description: '',
                credit: null,
                debit: null,
                balance: s.openingBalance,
            },
            ...s.lines.map((l) => ({
                date: l.date,
                entryNo: l.entryNo,
                branch: l.branch?.name ?? '',
                type: l.type,
                description: l.description,
                credit: l.credit || null,
                debit: l.debit || null,
                balance: l.balance,
            })),
        ];
        const wb = (0, workbook_1.newWorkbook)();
        const ws = (0, workbook_1.addSheet)(wb, 'Statement', [
            { header: 'Date', key: 'date', width: 13, format: workbook_1.DATE },
            { header: 'Entry No', key: 'entryNo', width: 13 },
            { header: 'Branch', key: 'branch', width: 16 },
            { header: 'Type', key: 'type', width: 15 },
            { header: 'Description', key: 'description', width: 40 },
            { header: 'In (+)', key: 'credit', width: 14, format: workbook_1.MONEY },
            { header: 'Out (−)', key: 'debit', width: 14, format: workbook_1.MONEY },
            { header: 'Balance', key: 'balance', width: 15, format: workbook_1.MONEY },
        ], rows);
        const closing = ws.addRow({
            type: 'Closing balance',
            balance: s.closingBalance,
        });
        closing.font = { bold: true };
        const safeName = s.partner.name.replace(/[^a-z0-9]+/gi, '-');
        return (0, workbook_1.toFile)(wb, `partner-${safeName}-statement.xlsx`);
    }
};
exports.PartnersController = PartnersController;
__decorate([
    (0, common_1.Post)(),
    (0, decorators_1.RequirePermissions)('partner.manage'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [partner_dto_1.CreatePartnerDto]),
    __metadata("design:returntype", void 0)
], PartnersController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, decorators_1.RequirePermissions)('partner.read'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('branch')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], PartnersController.prototype, "findAll", null);
__decorate([
    (0, common_1.Patch)('share-mode'),
    (0, decorators_1.RequirePermissions)('partner.manage'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [partner_dto_1.SetShareModeDto, Object]),
    __metadata("design:returntype", void 0)
], PartnersController.prototype, "setShareMode", null);
__decorate([
    (0, common_1.Post)('shares'),
    (0, decorators_1.RequirePermissions)('partner.manage'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [partner_dto_1.CreatePartnershipDto, Object]),
    __metadata("design:returntype", void 0)
], PartnersController.prototype, "addShare", null);
__decorate([
    (0, common_1.Get)('shares'),
    (0, decorators_1.RequirePermissions)('partner.read'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('branch')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], PartnersController.prototype, "branchShares", null);
__decorate([
    (0, common_1.Patch)('shares/:id'),
    (0, decorators_1.RequirePermissions)('partner.manage'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, partner_dto_1.UpdatePartnershipDto]),
    __metadata("design:returntype", void 0)
], PartnersController.prototype, "updateShare", null);
__decorate([
    (0, common_1.Post)('entries'),
    (0, decorators_1.RequirePermissions)('partner.manage'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [partner_dto_1.CreatePartnerEntryDto, Object]),
    __metadata("design:returntype", void 0)
], PartnersController.prototype, "createEntry", null);
__decorate([
    (0, common_1.Get)('entries'),
    (0, decorators_1.RequirePermissions)('partner.read'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('partner')),
    __param(2, (0, common_1.Query)('branch')),
    __param(3, (0, common_1.Query)('type')),
    __param(4, (0, common_1.Query)('from')),
    __param(5, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String, String]),
    __metadata("design:returntype", void 0)
], PartnersController.prototype, "findEntries", null);
__decorate([
    (0, common_1.Patch)('entries/:id'),
    (0, decorators_1.RequirePermissions)('partner.manage'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, partner_dto_1.UpdatePartnerEntryDto, Object]),
    __metadata("design:returntype", void 0)
], PartnersController.prototype, "updateEntry", null);
__decorate([
    (0, common_1.Delete)('entries/:id'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermissions)('partner.manage'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], PartnersController.prototype, "removeEntry", null);
__decorate([
    (0, common_1.Post)('distributions'),
    (0, decorators_1.RequirePermissions)('partner.manage'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [partner_dto_1.CreateDistributionDto, Object]),
    __metadata("design:returntype", void 0)
], PartnersController.prototype, "distribute", null);
__decorate([
    (0, common_1.Get)('distributions'),
    (0, decorators_1.RequirePermissions)('partner.read'),
    __param(0, (0, decorators_1.CurrentUser)()),
    __param(1, (0, common_1.Query)('branch')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], PartnersController.prototype, "findDistributions", null);
__decorate([
    (0, common_1.Get)('distributions/:id'),
    (0, decorators_1.RequirePermissions)('partner.read'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], PartnersController.prototype, "findDistribution", null);
__decorate([
    (0, common_1.Delete)('distributions/:id'),
    (0, common_1.HttpCode)(204),
    (0, decorators_1.RequirePermissions)('partner.manage'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], PartnersController.prototype, "removeDistribution", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, decorators_1.RequirePermissions)('partner.read'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PartnersController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, decorators_1.RequirePermissions)('partner.manage'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, partner_dto_1.UpdatePartnerDto]),
    __metadata("design:returntype", void 0)
], PartnersController.prototype, "update", null);
__decorate([
    (0, common_1.Get)(':id/statement'),
    (0, decorators_1.RequirePermissions)('partner.read'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __param(2, (0, common_1.Query)('branch')),
    __param(3, (0, common_1.Query)('from')),
    __param(4, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String, String, String]),
    __metadata("design:returntype", void 0)
], PartnersController.prototype, "statement", null);
__decorate([
    (0, common_1.Get)(':id/statement/excel'),
    (0, decorators_1.RequirePermissions)('partner.read'),
    __param(0, (0, common_1.Param)('id', parse_object_id_pipe_1.ParseObjectIdPipe)),
    __param(1, (0, decorators_1.CurrentUser)()),
    __param(2, (0, common_1.Query)('branch')),
    __param(3, (0, common_1.Query)('from')),
    __param(4, (0, common_1.Query)('to')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String, String, String]),
    __metadata("design:returntype", Promise)
], PartnersController.prototype, "statementExcel", null);
exports.PartnersController = PartnersController = __decorate([
    (0, common_1.Controller)('partners'),
    __metadata("design:paramtypes", [partners_service_1.PartnersService])
], PartnersController);
//# sourceMappingURL=partners.controller.js.map