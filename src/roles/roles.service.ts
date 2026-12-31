import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Role, RoleDocument } from './schemas/role.schema';
import { CreateRoleDto, UpdateRoleDto } from './dto/role.dto';
import { ALL_PERMISSIONS, PERMISSION_GROUPS } from '../auth/permissions';

export const ADMIN_ROLE_NAME = 'Admin';

@Injectable()
export class RolesService implements OnModuleInit {
  constructor(
    @InjectModel(Role.name) private readonly roleModel: Model<Role>,
  ) {}

  /** Makes sure the built-in Admin role exists and lists every permission. */
  async onModuleInit() {
    await this.roleModel
      .updateOne(
        { name: ADMIN_ROLE_NAME },
        {
          $set: { isSystem: true, permissions: ALL_PERMISSIONS },
          $setOnInsert: { description: 'Full access to everything' },
        },
        { upsert: true },
      )
      .exec();
  }

  getPermissions() {
    return PERMISSION_GROUPS;
  }

  getAdminRole() {
    return this.roleModel.findOne({ name: ADMIN_ROLE_NAME }).exec();
  }

  async create(dto: CreateRoleDto): Promise<RoleDocument> {
    try {
      return await this.roleModel.create({ ...dto, isSystem: false });
    } catch (err) {
      throw mapDuplicate(err);
    }
  }

  findAll() {
    return this.roleModel.find().sort({ isSystem: -1, name: 1 }).exec();
  }

  async findOne(id: string): Promise<RoleDocument> {
    const role = await this.roleModel.findById(id).exec();
    if (!role) throw new NotFoundException(`Role ${id} not found`);
    return role;
  }

  async update(id: string, dto: UpdateRoleDto): Promise<RoleDocument> {
    const role = await this.findOne(id);
    if (role.isSystem) {
      throw new BadRequestException('The Admin role cannot be edited');
    }
    role.set(dto);
    try {
      return await role.save();
    } catch (err) {
      throw mapDuplicate(err);
    }
  }

  /** `usersWithRole` is passed in by the controller to avoid a circular import. */
  async remove(id: string, usersWithRole: number): Promise<void> {
    const role = await this.findOne(id);
    if (role.isSystem) {
      throw new BadRequestException('The Admin role cannot be deleted');
    }
    if (usersWithRole > 0) {
      throw new BadRequestException(
        `${usersWithRole} user(s) still have this role; reassign them first`,
      );
    }
    await role.deleteOne();
  }
}

function mapDuplicate(err: unknown): unknown {
  if ((err as { code?: number })?.code === 11000) {
    return new ConflictException('A role with this name already exists');
  }
  return err;
}
