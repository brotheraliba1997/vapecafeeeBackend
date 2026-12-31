"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var UsersService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const bcrypt = __importStar(require("bcryptjs"));
const user_schema_1 = require("./schemas/user.schema");
const roles_service_1 = require("../roles/roles.service");
const branches_service_1 = require("../branches/branches.service");
let UsersService = UsersService_1 = class UsersService {
    userModel;
    roles;
    branches;
    config;
    logger = new common_1.Logger(UsersService_1.name);
    constructor(userModel, roles, branches, config) {
        this.userModel = userModel;
        this.roles = roles;
        this.branches = branches;
        this.config = config;
    }
    async onApplicationBootstrap() {
        if ((await this.userModel.estimatedDocumentCount()) > 0)
            return;
        const email = this.config.get('ADMIN_EMAIL');
        const password = this.config.get('ADMIN_PASSWORD');
        if (!email || !password) {
            this.logger.warn('No users exist. Set ADMIN_EMAIL and ADMIN_PASSWORD in .env to create the first admin.');
            return;
        }
        const adminRole = await this.roles.getAdminRole();
        await this.userModel.create({
            name: 'Admin',
            email,
            passwordHash: await bcrypt.hash(password, 10),
            role: adminRole._id,
        });
        this.logger.log(`Created first admin user: ${email}`);
    }
    async create(dto) {
        await this.roles.findOne(dto.role);
        if (dto.branch)
            await this.branches.findActiveOrFail(dto.branch);
        const { password, ...rest } = dto;
        try {
            const user = await this.userModel.create({
                ...rest,
                passwordHash: await bcrypt.hash(password, 10),
            });
            return this.findOne(user.id);
        }
        catch (err) {
            throw mapDuplicate(err);
        }
    }
    findAll() {
        return this.userModel
            .find()
            .populate('role', 'name isSystem')
            .populate('branch', 'name code')
            .sort({ name: 1 })
            .exec();
    }
    async findOne(id) {
        const user = await this.userModel
            .findById(id)
            .populate('role', 'name isSystem')
            .populate('branch', 'name code')
            .exec();
        if (!user)
            throw new common_1.NotFoundException(`User ${id} not found`);
        return user;
    }
    countByRole(roleId) {
        return this.userModel.countDocuments({ role: roleId }).exec();
    }
    async update(id, dto, actingUserId) {
        if (id === actingUserId && (dto.isActive === false || dto.role)) {
            throw new common_1.BadRequestException('You cannot deactivate yourself or change your own role');
        }
        if (dto.role)
            await this.roles.findOne(dto.role);
        if (dto.branch)
            await this.branches.findActiveOrFail(dto.branch);
        const { password, ...rest } = dto;
        const update = { ...rest };
        if (password)
            update.passwordHash = await bcrypt.hash(password, 10);
        try {
            const user = await this.userModel
                .findByIdAndUpdate(id, update, { new: true, runValidators: true })
                .exec();
            if (!user)
                throw new common_1.NotFoundException(`User ${id} not found`);
            return this.findOne(id);
        }
        catch (err) {
            throw mapDuplicate(err);
        }
    }
    async remove(id, actingUserId) {
        if (id === actingUserId) {
            throw new common_1.BadRequestException('You cannot delete your own account');
        }
        const res = await this.userModel.findByIdAndDelete(id).exec();
        if (!res)
            throw new common_1.NotFoundException(`User ${id} not found`);
    }
    async verifyCredentials(email, password) {
        const user = await this.userModel
            .findOne({ email: email.toLowerCase().trim() })
            .select('+passwordHash')
            .exec();
        if (!user || !user.isActive)
            return null;
        const ok = await bcrypt.compare(password, user.passwordHash);
        return ok ? user.id : null;
    }
    async loadAuthUser(id) {
        const user = await this.userModel
            .findById(id)
            .populate('role')
            .populate('branch', 'name')
            .exec();
        if (!user || !user.isActive || !user.role)
            return null;
        return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: {
                id: user.role.id,
                name: user.role.name,
                isSystem: user.role.isSystem,
                permissions: user.role.permissions,
            },
            branch: user.branch
                ? { id: user.branch.id, name: user.branch.name }
                : null,
        };
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = UsersService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        roles_service_1.RolesService,
        branches_service_1.BranchesService,
        config_1.ConfigService])
], UsersService);
function mapDuplicate(err) {
    if (err?.code === 11000) {
        return new common_1.ConflictException('A user with this email already exists');
    }
    return err;
}
//# sourceMappingURL=users.service.js.map