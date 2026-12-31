import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter, Types } from 'mongoose';
import { Branch, BranchDocument } from './schemas/branch.schema';
import {
  BranchFbrDto,
  CreateBranchDto,
  UpdateBranchDto,
} from './dto/branch.dto';

@Injectable()
export class BranchesService implements OnModuleInit {
  constructor(
    @InjectModel(Branch.name) private readonly branchModel: Model<Branch>,
  ) {}

  /** Creates a "Main" branch on first run so the system works out of the box. */
  async onModuleInit() {
    if ((await this.branchModel.estimatedDocumentCount()) === 0) {
      await this.branchModel.create({ name: 'Main Branch', code: 'MAIN' });
    }
  }

  async create(dto: CreateBranchDto): Promise<BranchDocument> {
    try {
      return await this.branchModel.create(dto);
    } catch (err) {
      throw mapDuplicate(err);
    }
  }

  /** `onlyId` limits the list to one branch (for branch-bound users). */
  findAll(onlyId?: string) {
    const filter: QueryFilter<Branch> = onlyId ? { _id: onlyId } : {};
    return this.branchModel.find(filter).sort({ name: 1 }).exec();
  }

  findActive() {
    return this.branchModel.find({ isActive: true }).sort({ name: 1 }).exec();
  }

  async findOne(id: string): Promise<BranchDocument> {
    const branch = await this.branchModel.findById(id).exec();
    if (!branch) throw new NotFoundException(`Branch ${id} not found`);
    return branch;
  }

  /** Like findOne, but also rejects inactive branches (for new entries). */
  async findActiveOrFail(id: string): Promise<BranchDocument> {
    const branch = await this.findOne(id);
    if (!branch.isActive) {
      throw new BadRequestException(`Branch "${branch.name}" is inactive`);
    }
    return branch;
  }

  async update(id: string, dto: UpdateBranchDto): Promise<BranchDocument> {
    try {
      const branch = await this.branchModel
        .findByIdAndUpdate(id, dto, { new: true, runValidators: true })
        .exec();
      if (!branch) throw new NotFoundException(`Branch ${id} not found`);
      return branch;
    } catch (err) {
      throw mapDuplicate(err);
    }
  }

  /** Turns FBR reporting on/off for a branch and sets its POS ID / token. */
  async setFbr(id: string, dto: BranchFbrDto): Promise<BranchDocument> {
    const branch = await this.branchModel
      .findById(id)
      .select('+fbrToken')
      .exec();
    if (!branch) throw new NotFoundException(`Branch ${id} not found`);
    const posId = dto.fbrPosId ?? branch.fbrPosId;
    if (dto.fbrEnabled && !posId) {
      throw new BadRequestException('"fbrPosId" is required to enable FBR');
    }
    branch.fbrEnabled = dto.fbrEnabled;
    if (dto.fbrPosId !== undefined) branch.fbrPosId = dto.fbrPosId;
    if (dto.fbrToken !== undefined) branch.fbrToken = dto.fbrToken || undefined;
    await branch.save();
    return this.findOne(id);
  }

  /** FBR settings including the secret token (internal use only). */
  async getFbrConfig(id: string | Types.ObjectId) {
    const b = await this.branchModel.findById(id).select('+fbrToken').exec();
    if (!b) throw new NotFoundException(`Branch ${String(id)} not found`);
    return {
      enabled: b.fbrEnabled,
      posId: b.fbrPosId,
      token: b.fbrToken,
      name: b.name,
    };
  }

  /**
   * Branches are never hard-deleted, because sales, stock and employees
   * point at them. Deactivating hides them from new entries.
   */
  async deactivate(id: string): Promise<BranchDocument> {
    return this.update(id, { isActive: false });
  }
}

function mapDuplicate(err: unknown): unknown {
  if ((err as { code?: number })?.code === 11000) {
    return new ConflictException('A branch with this name or code exists');
  }
  return err;
}
