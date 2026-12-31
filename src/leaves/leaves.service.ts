import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter, Types } from 'mongoose';
import {
  LeaveRequest,
  LeaveRequestDocument,
  LeaveStatus,
  LeaveType,
  LeaveTypeDocument,
} from './schemas/leave.schema';
import {
  ApplyLeaveDto,
  CreateLeaveTypeDto,
  ReviewLeaveDto,
  UpdateLeaveTypeDto,
} from './dto/leave.dto';
import { EmployeesService } from '../employees/employees.service';
import type { AuthUser } from '../auth/auth.types';
import { resolveBranch } from '../common/branch-scope';
import {
  daysInclusive,
  monthBounds,
  overlapDays,
  parseDay,
} from '../common/dates';

/** Statuses that use up quota and block overlapping requests. */
const ACTIVE = [LeaveStatus.Pending, LeaveStatus.Approved];

@Injectable()
export class LeavesService {
  constructor(
    @InjectModel(LeaveType.name) private readonly typeModel: Model<LeaveType>,
    @InjectModel(LeaveRequest.name)
    private readonly requestModel: Model<LeaveRequest>,
    private readonly employees: EmployeesService,
  ) {}

  // ---------- Leave types ----------

  async createType(dto: CreateLeaveTypeDto): Promise<LeaveTypeDocument> {
    try {
      return await this.typeModel.create(dto);
    } catch (err) {
      throw mapDuplicate(err);
    }
  }

  findTypes() {
    return this.typeModel.find().sort({ name: 1 }).exec();
  }

  async updateType(id: string, dto: UpdateLeaveTypeDto) {
    try {
      const t = await this.typeModel
        .findByIdAndUpdate(id, dto, { new: true, runValidators: true })
        .exec();
      if (!t) throw new NotFoundException(`Leave type ${id} not found`);
      return t;
    } catch (err) {
      throw mapDuplicate(err);
    }
  }

  // ---------- Requests ----------

  /**
   * Applies for leave. Without leave.manage a user can only apply for the
   * employee linked to their own login.
   */
  async apply(dto: ApplyLeaveDto, user: AuthUser, canManage: boolean) {
    const employee = await this.resolveEmployee(dto.employee, user, canManage);
    const type = await this.typeModel.findById(dto.leaveType).exec();
    if (!type || !type.isActive) {
      throw new NotFoundException('Leave type not found or inactive');
    }

    const fromDate = parseDay(dto.fromDate, 'fromDate');
    const toDate = parseDay(dto.toDate, 'toDate');
    if (toDate < fromDate) {
      throw new BadRequestException('toDate must be on or after fromDate');
    }
    if (fromDate.getUTCFullYear() !== toDate.getUTCFullYear()) {
      throw new BadRequestException(
        'A leave cannot cross into the next year; split it into two requests',
      );
    }
    const days = daysInclusive(fromDate, toDate);

    const overlap = await this.requestModel
      .exists({
        employee: employee._id,
        status: { $in: ACTIVE },
        fromDate: { $lte: toDate },
        toDate: { $gte: fromDate },
      })
      .exec();
    if (overlap) {
      throw new ConflictException(
        'There is already a pending or approved leave on these dates',
      );
    }

    if (type.yearlyQuota != null) {
      const used = await this.usedDays(
        employee._id,
        type._id,
        fromDate.getUTCFullYear(),
      );
      const remaining = type.yearlyQuota - used;
      if (days > remaining) {
        throw new BadRequestException(
          `Only ${remaining} day(s) of ${type.name} left this year (requested ${days})`,
        );
      }
    }

    const leave = await this.requestModel.create({
      employee: employee._id,
      branch: employee.branch,
      leaveType: type._id,
      fromDate,
      toDate,
      days,
      reason: dto.reason,
      appliedBy: user.id,
    });
    return this.findOne(leave.id, user, true);
  }

  /**
   * Lists leave requests. Without leave.read, only the caller's own.
   * GET /leaves?status=pending&employee=<id>&branch=<id>&year=2026
   */
  async findAll(
    query: {
      status?: string;
      employee?: string;
      branch?: string;
      year?: string;
    },
    user: AuthUser,
    canReadAll: boolean,
  ) {
    const filter: QueryFilter<LeaveRequest> = {};
    if (canReadAll) {
      const branch = resolveBranch(user, query.branch);
      if (branch) filter.branch = branch;
      if (query.employee) filter.employee = query.employee;
    } else {
      const own = await this.employees.findByUser(user.id);
      if (!own) return [];
      filter.employee = own._id;
    }
    if (query.status) filter.status = query.status as LeaveStatus;
    if (query.year) {
      const y = Number(query.year);
      filter.fromDate = {
        $gte: new Date(Date.UTC(y, 0, 1)),
        $lte: new Date(Date.UTC(y, 11, 31)),
      };
    }
    return this.requestModel
      .find(filter)
      .populate('employee', 'name designation')
      .populate('leaveType', 'name isPaid')
      .populate('reviewedBy', 'name')
      .sort({ fromDate: -1 })
      .exec();
  }

  async findOne(id: string, user: AuthUser, canReadAll: boolean) {
    const leave = await this.getVisible(id, user, canReadAll);
    await leave.populate([
      { path: 'employee', select: 'name designation' },
      { path: 'leaveType', select: 'name isPaid' },
      { path: 'reviewedBy', select: 'name' },
    ]);
    return leave;
  }

  /** Approve or reject a pending request. */
  async review(id: string, dto: ReviewLeaveDto, user: AuthUser) {
    const leave = await this.getVisible(id, user, true);
    if (leave.status !== LeaveStatus.Pending) {
      throw new BadRequestException(`This leave is already ${leave.status}`);
    }
    leave.status = dto.status as LeaveStatus;
    leave.reviewedBy = new Types.ObjectId(user.id);
    leave.reviewedAt = new Date();
    leave.reviewNote = dto.note;
    await leave.save();
    return this.findOne(id, user, true);
  }

  /**
   * Cancels a leave. Employees can cancel their own pending requests;
   * leave.manage can also cancel approved ones.
   */
  async cancel(id: string, user: AuthUser, canManage: boolean) {
    const leave = await this.getVisible(id, user, canManage);
    const allowed = canManage
      ? ACTIVE.includes(leave.status)
      : leave.status === LeaveStatus.Pending;
    if (!allowed) {
      throw new BadRequestException(
        `A ${leave.status} leave cannot be cancelled`,
      );
    }
    leave.status = LeaveStatus.Cancelled;
    await leave.save();
    return this.findOne(id, user, canManage);
  }

  /** Quota, used and remaining days per leave type for one year. */
  async balance(
    employeeId: string | undefined,
    year: number,
    user: AuthUser,
    canReadAll: boolean,
  ) {
    const employee = await this.resolveEmployee(employeeId, user, canReadAll);
    const types = await this.typeModel.find({ isActive: true }).exec();
    const result: {
      leaveType: { _id: Types.ObjectId; name: string; isPaid: boolean };
      quota: number | null;
      used: number;
      pending: number;
      remaining: number | null;
    }[] = [];
    for (const t of types) {
      const used = await this.usedDays(employee._id, t._id, year, [
        LeaveStatus.Approved,
      ]);
      const pending = await this.usedDays(employee._id, t._id, year, [
        LeaveStatus.Pending,
      ]);
      result.push({
        leaveType: { _id: t._id, name: t.name, isPaid: t.isPaid },
        quota: t.yearlyQuota,
        used,
        pending,
        remaining:
          t.yearlyQuota == null ? null : t.yearlyQuota - used - pending,
      });
    }
    return {
      employee: { _id: employee._id, name: employee.name },
      year,
      balances: result,
    };
  }

  /** Approved unpaid-leave days an employee has inside a YYYY-MM month (payroll). */
  async unpaidDaysInMonth(
    employee: Types.ObjectId,
    month: string,
  ): Promise<number> {
    const { start, end } = monthBounds(month);
    const unpaidTypes = await this.typeModel.find({ isPaid: false }).exec();
    if (!unpaidTypes.length) return 0;
    const leaves = await this.requestModel
      .find({
        employee,
        status: LeaveStatus.Approved,
        leaveType: { $in: unpaidTypes.map((t) => t._id) },
        fromDate: { $lte: end },
        toDate: { $gte: start },
      })
      .exec();
    return leaves.reduce(
      (sum, l) => sum + overlapDays(l.fromDate, l.toDate, start, end),
      0,
    );
  }

  private async usedDays(
    employee: Types.ObjectId,
    leaveType: Types.ObjectId,
    year: number,
    statuses: LeaveStatus[] = ACTIVE,
  ): Promise<number> {
    const [row] = await this.requestModel
      .aggregate<{ days: number }>([
        {
          $match: {
            employee,
            leaveType,
            status: { $in: statuses },
            fromDate: {
              $gte: new Date(Date.UTC(year, 0, 1)),
              $lte: new Date(Date.UTC(year, 11, 31)),
            },
          },
        },
        { $group: { _id: null, days: { $sum: '$days' } } },
      ])
      .exec();
    return row?.days ?? 0;
  }

  /** Request the caller may see: their branch (managers) or their own. */
  private async getVisible(
    id: string,
    user: AuthUser,
    canReadAll: boolean,
  ): Promise<LeaveRequestDocument> {
    const leave = await this.requestModel.findById(id).exec();
    let visible = !!leave;
    if (leave && canReadAll) {
      visible = !user.branch || String(leave.branch) === user.branch.id;
    } else if (leave) {
      const own = await this.employees.findByUser(user.id);
      visible = !!own && own._id.equals(leave.employee);
    }
    if (!visible) throw new NotFoundException(`Leave ${id} not found`);
    return leave!;
  }

  private async resolveEmployee(
    employeeId: string | undefined,
    user: AuthUser,
    canActForOthers: boolean,
  ) {
    const own = await this.employees.findByUser(user.id);
    if (!employeeId || (own && own.id === employeeId)) {
      if (!own) {
        throw new BadRequestException(
          'Your login is not linked to an employee; pass "employee"',
        );
      }
      return own;
    }
    if (!canActForOthers) {
      throw new ForbiddenException('You can only do this for yourself');
    }
    return this.employees.getOwned(employeeId, {
      branch: resolveBranch(user),
    });
  }
}

function mapDuplicate(err: unknown): unknown {
  if ((err as { code?: number })?.code === 11000) {
    return new ConflictException('A leave type with this name already exists');
  }
  return err;
}
