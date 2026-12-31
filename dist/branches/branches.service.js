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
exports.BranchesService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const branch_schema_1 = require("./schemas/branch.schema");
let BranchesService = class BranchesService {
    branchModel;
    constructor(branchModel) {
        this.branchModel = branchModel;
    }
    async onModuleInit() {
        if ((await this.branchModel.estimatedDocumentCount()) === 0) {
            await this.branchModel.create({ name: 'Main Branch', code: 'MAIN' });
        }
    }
    async create(dto) {
        try {
            return await this.branchModel.create(dto);
        }
        catch (err) {
            throw mapDuplicate(err);
        }
    }
    findAll(onlyId) {
        const filter = onlyId ? { _id: onlyId } : {};
        return this.branchModel.find(filter).sort({ name: 1 }).exec();
    }
    findActive() {
        return this.branchModel.find({ isActive: true }).sort({ name: 1 }).exec();
    }
    async findOne(id) {
        const branch = await this.branchModel.findById(id).exec();
        if (!branch)
            throw new common_1.NotFoundException(`Branch ${id} not found`);
        return branch;
    }
    async findActiveOrFail(id) {
        const branch = await this.findOne(id);
        if (!branch.isActive) {
            throw new common_1.BadRequestException(`Branch "${branch.name}" is inactive`);
        }
        return branch;
    }
    async update(id, dto) {
        try {
            const branch = await this.branchModel
                .findByIdAndUpdate(id, dto, { new: true, runValidators: true })
                .exec();
            if (!branch)
                throw new common_1.NotFoundException(`Branch ${id} not found`);
            return branch;
        }
        catch (err) {
            throw mapDuplicate(err);
        }
    }
    async setFbr(id, dto) {
        const branch = await this.branchModel
            .findById(id)
            .select('+fbrToken')
            .exec();
        if (!branch)
            throw new common_1.NotFoundException(`Branch ${id} not found`);
        const posId = dto.fbrPosId ?? branch.fbrPosId;
        if (dto.fbrEnabled && !posId) {
            throw new common_1.BadRequestException('"fbrPosId" is required to enable FBR');
        }
        branch.fbrEnabled = dto.fbrEnabled;
        if (dto.fbrPosId !== undefined)
            branch.fbrPosId = dto.fbrPosId;
        if (dto.fbrToken !== undefined)
            branch.fbrToken = dto.fbrToken || undefined;
        await branch.save();
        return this.findOne(id);
    }
    async getFbrConfig(id) {
        const b = await this.branchModel.findById(id).select('+fbrToken').exec();
        if (!b)
            throw new common_1.NotFoundException(`Branch ${String(id)} not found`);
        return {
            enabled: b.fbrEnabled,
            posId: b.fbrPosId,
            token: b.fbrToken,
            name: b.name,
        };
    }
    async deactivate(id) {
        return this.update(id, { isActive: false });
    }
};
exports.BranchesService = BranchesService;
exports.BranchesService = BranchesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(branch_schema_1.Branch.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], BranchesService);
function mapDuplicate(err) {
    if (err?.code === 11000) {
        return new common_1.ConflictException('A branch with this name or code exists');
    }
    return err;
}
//# sourceMappingURL=branches.service.js.map