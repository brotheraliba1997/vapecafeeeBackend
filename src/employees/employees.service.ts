import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter } from 'mongoose';
import {
  Employee,
  EmployeeDocument,
  EmploymentStatus,
} from './schemas/employee.schema';
import {
  CreateEmployeeDto,
  EmployeeExitDto,
  UpdateEmployeeDto,
} from './dto/employee.dto';
import { BranchesService } from '../branches/branches.service';
import { escapeRegex } from '../common/escape-regex';

/** `branch` limits lookups to one branch; undefined = all branches. */
export interface Scope {
  branch?: string;
}

@Injectable()
export class EmployeesService {
  constructor(
    @InjectModel(Employee.name)
    private readonly employeeModel: Model<Employee>,
    private readonly branches: BranchesService,
  ) {}

  async create(dto: CreateEmployeeDto, branch: string) {
    await this.branches.findActiveOrFail(branch);
    await this.checkShift(dto.shift);
    try {
      const e = await this.employeeModel.create({ ...dto, branch });
      return this.findOne(e.id, {});
    } catch (err) {
      throw mapDuplicate(err);
    }
  }

  findAll(
    query: Scope & { search?: string; active?: string; status?: string },
  ) {
    const filter: QueryFilter<Employee> = {};
    if (query.branch) filter.branch = query.branch;
    if (query.status) {
      if (
        !Object.values(EmploymentStatus).includes(
          query.status as EmploymentStatus,
        )
      ) {
        throw new BadRequestException(
          '"status" must be active, resigned or terminated',
        );
      }
      filter.employmentStatus = query.status as EmploymentStatus;
    }
    if (query.active === 'true') filter.isActive = true;
    if (query.active === 'false') filter.isActive = false;
    if (query.search) {
      const rx = new RegExp(escapeRegex(query.search), 'i');
      filter.$or = [{ name: rx }, { phone: rx }, { cnic: rx }];
    }
    return this.employeeModel
      .find(filter)
      .populate('branch', 'name code')
      .populate('user', 'name email')
      .populate('shift', 'name startTime endTime')
      .sort({ name: 1 })
      .exec();
  }

  /** Unpopulated employee the caller may see. */
  async getOwned(id: string, scope: Scope): Promise<EmployeeDocument> {
    const e = await this.employeeModel.findById(id).exec();
    if (!e || (scope.branch && String(e.branch) !== scope.branch)) {
      throw new NotFoundException(`Employee ${id} not found`);
    }
    return e;
  }

  async findOne(id: string, scope: Scope): Promise<EmployeeDocument> {
    const e = await this.getOwned(id, scope);
    await e.populate([
      { path: 'branch', select: 'name code' },
      { path: 'user', select: 'name email' },
      { path: 'shift', select: 'name startTime endTime' },
    ]);
    return e;
  }

  async update(id: string, dto: UpdateEmployeeDto, scope: Scope) {
    const e = await this.getOwned(id, scope);
    if (dto.branch) {
      // Branch-bound users cannot move employees to another branch.
      if (scope.branch && dto.branch !== scope.branch) {
        throw new NotFoundException(`Branch ${dto.branch} not found`);
      }
      await this.branches.findActiveOrFail(dto.branch);
    }
    await this.checkShift(dto.shift);
    if (
      dto.isActive === true &&
      e.employmentStatus !== EmploymentStatus.Active
    ) {
      throw new BadRequestException(
        'This employee has left the company; use POST /employees/:id/rejoin',
      );
    }
    e.set(dto);
    try {
      await e.save();
    } catch (err) {
      throw mapDuplicate(err);
    }
    return this.findOne(id, scope);
  }

  /**
   * Employee leaves the company (resigned / terminated). Kept for history;
   * attendance stops after leftDate and the last salary is pro-rated.
   */
  async exit(id: string, dto: EmployeeExitDto, scope: Scope) {
    const e = await this.getOwned(id, scope);
    const leftDate = new Date(dto.leftDate.slice(0, 10) + 'T00:00:00.000Z');
    if (leftDate < e.joinDate) {
      throw new BadRequestException('Left date is before the join date');
    }
    e.set({
      employmentStatus: dto.status,
      leftDate,
      leftReason: dto.reason,
      isActive: false,
    });
    await e.save();
    return this.findOne(id, scope);
  }

  /** Brings a resigned / terminated employee back. */
  async rejoin(id: string, scope: Scope) {
    const e = await this.getOwned(id, scope);
    e.set({
      employmentStatus: EmploymentStatus.Active,
      leftDate: null,
      leftReason: undefined,
      isActive: true,
    });
    await e.save();
    return this.findOne(id, scope);
  }

  private async checkShift(shift?: string | null) {
    if (!shift) return;
    const exists = await this.employeeModel.db
      .model('Shift')
      .exists({ _id: shift })
      .exec();
    if (!exists) throw new NotFoundException(`Shift ${shift} not found`);
  }

  /** The employee record linked to a login account, if any. */
  findByUser(userId: string) {
    return this.employeeModel.findOne({ user: userId, isActive: true }).exec();
  }

  /**
   * Employees to pay for a month: joined by its end, and either active or
   * left during/after it (their last salary).
   */
  findForPayroll(monthStart: Date, monthEnd: Date, branch?: string) {
    const filter: QueryFilter<Employee> = {
      joinDate: { $lte: monthEnd },
      $or: [
        { isActive: true },
        {
          employmentStatus: { $ne: EmploymentStatus.Active },
          leftDate: { $gte: monthStart },
        },
      ],
    };
    if (branch) filter.branch = branch;
    return this.employeeModel.find(filter).exec();
  }
}

function mapDuplicate(err: unknown): unknown {
  const e = err as { code?: number; keyPattern?: Record<string, unknown> };
  if (e?.code === 11000) {
    return new ConflictException(
      e.keyPattern?.deviceUserId
        ? 'Another employee in this branch already has this machine ID'
        : 'That login account is already linked to another employee',
    );
  }
  return err;
}
