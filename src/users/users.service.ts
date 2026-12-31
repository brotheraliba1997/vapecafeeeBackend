import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  OnApplicationBootstrap,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';
import { RolesService } from '../roles/roles.service';
import { RoleDocument } from '../roles/schemas/role.schema';
import { AuthUser } from '../auth/auth.types';
import { BranchesService } from '../branches/branches.service';
import { BranchDocument } from '../branches/schemas/branch.schema';

@Injectable()
export class UsersService implements OnApplicationBootstrap {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectModel(User.name) private readonly userModel: Model<User>,
    private readonly roles: RolesService,
    private readonly branches: BranchesService,
    private readonly config: ConfigService,
  ) {}

  /** Creates the first Admin user from .env when the database has no users. */
  async onApplicationBootstrap() {
    if ((await this.userModel.estimatedDocumentCount()) > 0) return;
    const email = this.config.get<string>('ADMIN_EMAIL');
    const password = this.config.get<string>('ADMIN_PASSWORD');
    if (!email || !password) {
      this.logger.warn(
        'No users exist. Set ADMIN_EMAIL and ADMIN_PASSWORD in .env to create the first admin.',
      );
      return;
    }
    const adminRole = await this.roles.getAdminRole();
    await this.userModel.create({
      name: 'Admin',
      email,
      passwordHash: await bcrypt.hash(password, 10),
      role: adminRole!._id,
    });
    this.logger.log(`Created first admin user: ${email}`);
  }

  async create(dto: CreateUserDto): Promise<UserDocument> {
    await this.roles.findOne(dto.role);
    if (dto.branch) await this.branches.findActiveOrFail(dto.branch);
    const { password, ...rest } = dto;
    try {
      const user = await this.userModel.create({
        ...rest,
        passwordHash: await bcrypt.hash(password, 10),
      });
      return this.findOne(user.id);
    } catch (err) {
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

  async findOne(id: string): Promise<UserDocument> {
    const user = await this.userModel
      .findById(id)
      .populate('role', 'name isSystem')
      .populate('branch', 'name code')
      .exec();
    if (!user) throw new NotFoundException(`User ${id} not found`);
    return user;
  }

  countByRole(roleId: string) {
    return this.userModel.countDocuments({ role: roleId }).exec();
  }

  async update(
    id: string,
    dto: UpdateUserDto,
    actingUserId: string,
  ): Promise<UserDocument> {
    if (id === actingUserId && (dto.isActive === false || dto.role)) {
      throw new BadRequestException(
        'You cannot deactivate yourself or change your own role',
      );
    }
    if (dto.role) await this.roles.findOne(dto.role);
    if (dto.branch) await this.branches.findActiveOrFail(dto.branch);
    const { password, ...rest } = dto;
    const update: Partial<User> = { ...rest } as Partial<User>;
    if (password) update.passwordHash = await bcrypt.hash(password, 10);
    try {
      const user = await this.userModel
        .findByIdAndUpdate(id, update, { new: true, runValidators: true })
        .exec();
      if (!user) throw new NotFoundException(`User ${id} not found`);
      return this.findOne(id);
    } catch (err) {
      throw mapDuplicate(err);
    }
  }

  async remove(id: string, actingUserId: string): Promise<void> {
    if (id === actingUserId) {
      throw new BadRequestException('You cannot delete your own account');
    }
    const res = await this.userModel.findByIdAndDelete(id).exec();
    if (!res) throw new NotFoundException(`User ${id} not found`);
  }

  /** Checks email + password; returns the user id or null. */
  async verifyCredentials(
    email: string,
    password: string,
  ): Promise<string | null> {
    const user = await this.userModel
      .findOne({ email: email.toLowerCase().trim() })
      .select('+passwordHash')
      .exec();
    if (!user || !user.isActive) return null;
    const ok = await bcrypt.compare(password, user.passwordHash);
    return ok ? user.id : null;
  }

  /**
   * Loads the user with their role's current permissions. Called on every
   * request, so role changes take effect immediately.
   */
  async loadAuthUser(id: string): Promise<AuthUser | null> {
    const user = await this.userModel
      .findById(id)
      .populate<{ role: RoleDocument | null }>('role')
      .populate<{ branch: BranchDocument | null }>('branch', 'name')
      .exec();
    if (!user || !user.isActive || !user.role) return null;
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
}

function mapDuplicate(err: unknown): unknown {
  if ((err as { code?: number })?.code === 11000) {
    return new ConflictException('A user with this email already exists');
  }
  return err;
}
