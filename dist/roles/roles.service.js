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
exports.RolesService = exports.ADMIN_ROLE_NAME = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const role_schema_1 = require("./schemas/role.schema");
const permissions_1 = require("../auth/permissions");
exports.ADMIN_ROLE_NAME = 'Admin';
let RolesService = class RolesService {
    roleModel;
    constructor(roleModel) {
        this.roleModel = roleModel;
    }
    async onModuleInit() {
        await this.roleModel
            .updateOne({ name: exports.ADMIN_ROLE_NAME }, {
            $set: { isSystem: true, permissions: permissions_1.ALL_PERMISSIONS },
            $setOnInsert: { description: 'Full access to everything' },
        }, { upsert: true })
            .exec();
    }
    getPermissions() {
        return permissions_1.PERMISSION_GROUPS;
    }
    getAdminRole() {
        return this.roleModel.findOne({ name: exports.ADMIN_ROLE_NAME }).exec();
    }
    async create(dto) {
        try {
            return await this.roleModel.create({ ...dto, isSystem: false });
        }
        catch (err) {
            throw mapDuplicate(err);
        }
    }
    findAll() {
        return this.roleModel.find().sort({ isSystem: -1, name: 1 }).exec();
    }
    async findOne(id) {
        const role = await this.roleModel.findById(id).exec();
        if (!role)
            throw new common_1.NotFoundException(`Role ${id} not found`);
        return role;
    }
    async update(id, dto) {
        const role = await this.findOne(id);
        if (role.isSystem) {
            throw new common_1.BadRequestException('The Admin role cannot be edited');
        }
        role.set(dto);
        try {
            return await role.save();
        }
        catch (err) {
            throw mapDuplicate(err);
        }
    }
    async remove(id, usersWithRole) {
        const role = await this.findOne(id);
        if (role.isSystem) {
            throw new common_1.BadRequestException('The Admin role cannot be deleted');
        }
        if (usersWithRole > 0) {
            throw new common_1.BadRequestException(`${usersWithRole} user(s) still have this role; reassign them first`);
        }
        await role.deleteOne();
    }
};
exports.RolesService = RolesService;
exports.RolesService = RolesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(role_schema_1.Role.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], RolesService);
function mapDuplicate(err) {
    if (err?.code === 11000) {
        return new common_1.ConflictException('A role with this name already exists');
    }
    return err;
}
//# sourceMappingURL=roles.service.js.map