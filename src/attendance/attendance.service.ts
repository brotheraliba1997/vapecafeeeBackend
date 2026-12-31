import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  OnApplicationBootstrap,
  OnModuleDestroy,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { AnyBulkWriteOperation, Model, QueryFilter, Types } from 'mongoose';
import {
  Attendance,
  AttendanceDocument,
  AttendanceStatus,
  Punch,
  PunchSource,
  Shift,
  ShiftDocument,
} from './schemas/attendance.schemas';
import {
  ManualAttendanceDto,
  ManualPunchDto,
  UpdateAttendanceDto,
} from './dto/attendance.dto';
import {
  addDays,
  eachDay,
  minutesBetween,
  monthDays,
  pktDate,
  pktInstant,
  todayPkt,
  toMinutes,
  weekday,
} from './attendance-time';
import { AttendanceSetupService } from './attendance-setup.service';
import {
  Employee,
  EmployeeDocument,
} from '../employees/schemas/employee.schema';
import { LeaveRequest, LeaveStatus } from '../leaves/schemas/leave.schema';

const HOUR = 60;
/** A day's punches are those from 4h before shift start to 20h after it. */
const WINDOW_BEFORE_MIN = 4 * HOUR;
const WINDOW_AFTER_MIN = 20 * HOUR;
const AUTO_EVERY_MS = 60 * 60 * 1000;

interface Scope {
  branch?: string;
}

/** A punch coming in from a machine or an Excel sheet. */
export interface IncomingPunch {
  deviceUserId: string;
  time: Date;
  state?: string;
  verifyMode?: string;
}

/** Shift timing for one day, as instants. */
function shiftWindow(shift: Shift, date: string) {
  const startMin = toMinutes(shift.startTime);
  let endMin = toMinutes(shift.endTime);
  if (endMin <= startMin) endMin += 24 * HOUR; // ends after midnight
  return {
    start: pktInstant(date, startMin),
    end: pktInstant(date, endMin),
    from: pktInstant(date, startMin - WINDOW_BEFORE_MIN),
    to: pktInstant(date, startMin + WINDOW_AFTER_MIN),
  };
}

/** The work day a punch belongs to (a 1 AM punch can be last night's shift). */
function workDayOf(time: Date, shift: Shift): string {
  const d = pktDate(time);
  return time < shiftWindow(shift, d).from ? addDays(d, -1) : d;
}

const isoDay = (d: Date) => d.toISOString().slice(0, 10);

@Injectable()
export class AttendanceService
  implements OnApplicationBootstrap, OnModuleDestroy
{
  private readonly logger = new Logger(AttendanceService.name);
  private timer?: NodeJS.Timeout;

  constructor(
    @InjectModel(Attendance.name)
    private readonly attendanceModel: Model<Attendance>,
    @InjectModel(Punch.name) private readonly punchModel: Model<Punch>,
    @InjectModel(Shift.name) private readonly shiftModel: Model<Shift>,
    @InjectModel(Employee.name)
    private readonly employeeModel: Model<Employee>,
    @InjectModel(LeaveRequest.name)
    private readonly leaveModel: Model<LeaveRequest>,
    private readonly setup: AttendanceSetupService,
  ) {}

  /** Every hour: work out yesterday and today (marks absents etc.). */
  onApplicationBootstrap() {
    this.timer = setInterval(() => void this.autoProcess(), AUTO_EVERY_MS);
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  private async autoProcess() {
    try {
      const today = todayPkt();
      await this.process({ from: addDays(today, -1), to: today });
    } catch (err) {
      this.logger.error(`Attendance auto-process failed: ${String(err)}`);
    }
  }

  // ======================= Punches =======================

  /**
   * Saves punches for a branch (duplicates are ignored) and updates the
   * attendance of the employees / days they touch.
   */
  async ingest(
    branch: string,
    punches: IncomingPunch[],
    source: PunchSource,
    extra: { device?: Types.ObjectId; userId?: string } = {},
  ): Promise<{ received: number; saved: number; unknownIds: string[] }> {
    if (!punches.length) return { received: 0, saved: 0, unknownIds: [] };
    let saved = 0;
    try {
      const res = await this.punchModel.insertMany(
        punches.map((p) => ({
          branch,
          deviceUserId: p.deviceUserId,
          time: p.time,
          state: p.state,
          verifyMode: p.verifyMode,
          source,
          device: extra.device,
          addedBy: extra.userId,
        })),
        { ordered: false },
      );
      saved = res.length;
    } catch (err) {
      const e = err as {
        code?: number;
        insertedDocs?: unknown[];
        writeErrors?: { code?: number; err?: { code?: number } }[];
      };
      const errors = e.writeErrors ?? [];
      const onlyDuplicates =
        errors.length > 0 &&
        errors.every((w) => (w.err?.code ?? w.code) === 11000);
      if (!onlyDuplicates && e.code !== 11000) throw err;
      saved = e.insertedDocs?.length ?? punches.length - errors.length;
    }

    const ids = [...new Set(punches.map((p) => p.deviceUserId))];
    const employees = await this.employeeModel
      .find({ branch, deviceUserId: { $in: ids } })
      .exec();
    const known = new Set(employees.map((e) => e.deviceUserId));
    for (const e of employees) {
      const shift = e.shift
        ? await this.shiftModel.findById(e.shift).exec()
        : null;
      if (!shift) continue;
      const days = punches
        .filter((p) => p.deviceUserId === e.deviceUserId)
        .map((p) => workDayOf(p.time, shift));
      if (!days.length) continue;
      days.sort();
      await this.processEmployee(e, shift, days[0], days[days.length - 1]);
    }
    return {
      received: punches.length,
      saved,
      unknownIds: ids.filter((id) => !known.has(id)),
    };
  }

  async manualPunch(dto: ManualPunchDto, userId: string, scope: Scope) {
    const e = await this.getEmployee(dto.employee, scope);
    const time = new Date(dto.time);
    const punch = await this.punchModel.create({
      branch: e.branch,
      employee: e._id,
      deviceUserId: null,
      time,
      source: PunchSource.Manual,
      note: dto.note,
      addedBy: userId,
    });
    await this.reprocessAround(e, time);
    return punch;
  }

  /** GET /attendance/punches?employee=&branch=&from=&to= */
  async findPunches(
    query: Scope & { employee?: string; from?: string; to?: string },
  ) {
    const filter: QueryFilter<Punch> = {};
    if (query.branch) filter.branch = query.branch;
    if (query.employee) {
      const e = await this.getEmployee(query.employee, query);
      filter.$or = this.punchOwner(e);
    }
    if (query.from || query.to) {
      filter.time = {
        ...(query.from ? { $gte: pktInstant(query.from, 0) } : {}),
        ...(query.to ? { $lt: pktInstant(addDays(query.to, 1), 0) } : {}),
      };
    }
    return this.punchModel
      .find(filter)
      .populate('employee', 'name')
      .populate('device', 'name serialNumber')
      .sort({ time: -1 })
      .limit(2000)
      .exec();
  }

  async removePunch(id: string, scope: Scope) {
    const p = await this.punchModel.findById(id).exec();
    if (!p || (scope.branch && String(p.branch) !== scope.branch)) {
      throw new NotFoundException(`Punch ${id} not found`);
    }
    await p.deleteOne();
    const e = p.employee
      ? await this.employeeModel.findById(p.employee).exec()
      : await this.employeeModel
          .findOne({ branch: p.branch, deviceUserId: p.deviceUserId })
          .exec();
    if (e) await this.reprocessAround(e, p.time);
  }

  // ======================= Processing =======================

  /**
   * Works out daily attendance from punches, leaves, holidays and weekly
   * offs for every employee with a shift. Days set by hand are kept.
   */
  async process(query: {
    from: string;
    to: string;
    branch?: string;
    employee?: string;
  }) {
    eachDay(query.from, query.to); // validates the range
    const filter: QueryFilter<Employee> = { shift: { $ne: null } };
    if (query.branch) filter.branch = query.branch;
    if (query.employee) filter._id = query.employee;
    const employees = await this.employeeModel.find(filter).exec();
    const shifts = new Map(
      (await this.shiftModel.find().exec()).map((s) => [s.id, s]),
    );
    let days = 0;
    for (const e of employees) {
      const shift = shifts.get(String(e.shift));
      if (!shift) continue;
      days += await this.processEmployee(e, shift, query.from, query.to);
    }
    return { employees: employees.length, days };
  }

  /** Processes one employee's days; returns how many were written. */
  private async processEmployee(
    e: EmployeeDocument,
    shift: ShiftDocument,
    from: string,
    to: string,
  ): Promise<number> {
    const today = todayPkt();
    const join = isoDay(e.joinDate);
    const left = e.leftDate ? isoDay(e.leftDate) : undefined;
    const branch = String(e.branch);

    // Days outside employment never have automatic attendance.
    await this.attendanceModel
      .deleteMany({
        employee: e._id,
        isManual: { $ne: true },
        date: { $gte: from, $lte: to },
        $or: [
          { date: { $lt: join } },
          ...(left ? [{ date: { $gt: left } }] : []),
        ],
      })
      .exec();

    const days = eachDay(from, to).filter(
      (d) => d >= join && (!left || d <= left) && d <= today,
    );
    if (!days.length || !shift.isActive) return 0;
    const first = days[0];
    const last = days[days.length - 1];

    const [punches, leaves, holidays, manual] = await Promise.all([
      this.punchModel
        .find({
          $or: this.punchOwner(e),
          time: {
            $gte: shiftWindow(shift, first).from,
            $lt: shiftWindow(shift, last).to,
          },
        })
        .sort({ time: 1 })
        .exec(),
      this.leaveModel
        .find({
          employee: e._id,
          status: LeaveStatus.Approved,
          fromDate: { $lte: new Date(`${last}T00:00:00.000Z`) },
          toDate: { $gte: new Date(`${first}T00:00:00.000Z`) },
        })
        .populate<{ leaveType: { name: string } }>('leaveType', 'name')
        .exec(),
      this.setup.holidayMap(first, last, branch),
      this.attendanceModel
        .find({
          employee: e._id,
          date: { $gte: first, $lte: last },
          isManual: true,
        })
        .select('date')
        .exec(),
    ]);
    const manualDays = new Set(manual.map((m) => m.date));

    const ops: AnyBulkWriteOperation<Attendance>[] = [];
    for (const date of days) {
      if (manualDays.has(date)) continue;
      const w = shiftWindow(shift, date);
      const times = punches
        .filter((p) => p.time >= w.from && p.time < w.to)
        .map((p) => p.time);
      // Today: no verdict until the shift is over, unless they punched.
      if (date === today && !times.length && new Date() < w.end) continue;

      const leave = leaves.find(
        (l) => isoDay(l.fromDate) <= date && isoDay(l.toDate) >= date,
      );
      const holidayName = holidays.get(date);
      const weeklyOff = shift.weeklyOffDays.includes(weekday(date));
      const record = this.evaluate(shift, w, times, {
        leaveTypeName: leave?.leaveType?.name,
        holidayName,
        weeklyOff,
      });
      ops.push({
        updateOne: {
          filter: { employee: e._id, date },
          update: {
            $set: { ...record, branch: e.branch, shift: shift._id },
            $setOnInsert: { isManual: false },
          },
          upsert: true,
        },
      });
    }
    if (ops.length) await this.attendanceModel.bulkWrite(ops);
    return ops.length;
  }

  /** Decides one day's status and timings. */
  private evaluate(
    shift: Shift,
    w: { start: Date; end: Date },
    times: Date[],
    day: { leaveTypeName?: string; holidayName?: string; weeklyOff: boolean },
  ) {
    const record = {
      status: AttendanceStatus.Absent,
      checkIn: null as Date | null,
      checkOut: null as Date | null,
      workedMinutes: 0,
      lateMinutes: 0,
      earlyLeaveMinutes: 0,
      overtimeMinutes: 0,
      missingCheckOut: false,
      workedOnOffDay: false,
      leaveTypeName: day.leaveTypeName ?? null,
      holidayName: day.holidayName ?? null,
    };
    const offDay = !!day.holidayName || day.weeklyOff;

    if (times.length) {
      const checkIn = times[0];
      const lastPunch = times[times.length - 1];
      const checkOut =
        times.length > 1 && minutesBetween(checkIn, lastPunch) >= 1
          ? lastPunch
          : null;
      record.checkIn = checkIn;
      record.checkOut = checkOut;
      record.missingCheckOut = !checkOut;
      const late = Math.max(0, minutesBetween(w.start, checkIn));
      if (checkOut) {
        record.workedMinutes = minutesBetween(checkIn, checkOut);
        record.earlyLeaveMinutes = Math.max(0, minutesBetween(checkOut, w.end));
        record.overtimeMinutes = Math.max(0, minutesBetween(w.end, checkOut));
      }
      if (offDay) {
        record.status = AttendanceStatus.Present;
        record.workedOnOffDay = true;
        return record;
      }
      record.lateMinutes = late > shift.graceMinutes ? late : 0;
      record.status = record.lateMinutes
        ? AttendanceStatus.Late
        : AttendanceStatus.Present;
      const halfByLate =
        shift.halfDayLateMinutes > 0 && late >= shift.halfDayLateMinutes;
      const halfByHours =
        !!checkOut &&
        shift.halfDayWorkMinutes > 0 &&
        record.workedMinutes < shift.halfDayWorkMinutes;
      if (halfByLate || halfByHours) record.status = AttendanceStatus.HalfDay;
      return record;
    }
    if (day.leaveTypeName) record.status = AttendanceStatus.Leave;
    else if (day.holidayName) record.status = AttendanceStatus.Holiday;
    else if (day.weeklyOff) record.status = AttendanceStatus.WeeklyOff;
    return record;
  }

  /** Re-works the day(s) around a punch time for one employee. */
  private async reprocessAround(e: EmployeeDocument, time: Date) {
    const shift = e.shift
      ? await this.shiftModel.findById(e.shift).exec()
      : null;
    if (!shift) return;
    const day = workDayOf(time, shift);
    await this.processEmployee(e, shift, day, day);
  }

  /** Punches of an employee: by machine ID in their branch, or entered for them. */
  private punchOwner(e: EmployeeDocument): QueryFilter<Punch>[] {
    const owner: QueryFilter<Punch>[] = [{ employee: e._id }];
    if (e.deviceUserId) {
      owner.push({ branch: e.branch, deviceUserId: e.deviceUserId });
    }
    return owner;
  }

  // ======================= Daily records =======================

  /** GET /attendance?date=&from=&to=&branch=&employee=&status= */
  findAll(
    query: Scope & {
      from?: string;
      to?: string;
      employee?: string;
      status?: string;
    },
  ) {
    const filter: QueryFilter<Attendance> = {};
    if (query.branch) filter.branch = query.branch;
    if (query.employee) filter.employee = query.employee;
    if (query.status) {
      if (
        !Object.values(AttendanceStatus).includes(
          query.status as AttendanceStatus,
        )
      ) {
        throw new BadRequestException(
          `"status" must be one of: ${Object.values(AttendanceStatus).join(', ')}`,
        );
      }
      filter.status = query.status as AttendanceStatus;
    }
    if (query.from || query.to) {
      filter.date = {
        ...(query.from ? { $gte: query.from } : {}),
        ...(query.to ? { $lte: query.to } : {}),
      };
    }
    return this.attendanceModel
      .find(filter)
      .populate('employee', 'name designation deviceUserId')
      .populate('branch', 'name code')
      .populate('shift', 'name startTime endTime')
      .sort({ date: -1 })
      .limit(5000)
      .exec();
  }

  async findOne(id: string, scope: Scope): Promise<AttendanceDocument> {
    const a = await this.attendanceModel.findById(id).exec();
    if (!a || (scope.branch && String(a.branch) !== scope.branch)) {
      throw new NotFoundException(`Attendance ${id} not found`);
    }
    await a.populate([
      { path: 'employee', select: 'name designation deviceUserId' },
      { path: 'shift', select: 'name startTime endTime' },
      { path: 'editedBy', select: 'name' },
    ]);
    return a;
  }

  /** Creates or overwrites a day by hand. */
  async setManual(dto: ManualAttendanceDto, userId: string, scope: Scope) {
    const e = await this.getEmployee(dto.employee, scope);
    const shift = e.shift
      ? await this.shiftModel.findById(e.shift).exec()
      : null;
    const fields = this.manualFields(dto, shift, dto.date);
    const a = await this.attendanceModel
      .findOneAndUpdate(
        { employee: e._id, date: dto.date },
        {
          $set: {
            ...fields,
            branch: e.branch,
            shift: shift?._id,
            isManual: true,
            editedBy: userId,
          },
        },
        { upsert: true, new: true, runValidators: true },
      )
      .exec();
    return this.findOne(a.id, scope);
  }

  async update(
    id: string,
    dto: UpdateAttendanceDto,
    userId: string,
    scope: Scope,
  ) {
    const a = await this.findOne(id, scope);
    const shift = a.shift
      ? await this.shiftModel.findById(a.shift).exec()
      : null;
    const merged = {
      status: dto.status ?? a.status,
      checkIn:
        dto.checkIn !== undefined
          ? dto.checkIn
          : (a.checkIn?.toISOString() ?? null),
      checkOut:
        dto.checkOut !== undefined
          ? dto.checkOut
          : (a.checkOut?.toISOString() ?? null),
      note: dto.note ?? a.note,
    };
    a.set({
      ...this.manualFields(merged, shift, a.date),
      isManual: true,
      editedBy: userId,
    });
    await a.save();
    return this.findOne(id, scope);
  }

  /** Undoes a manual change: the day is worked out from punches again. */
  async reset(id: string, scope: Scope) {
    const a = await this.findOne(id, scope);
    const e = await this.employeeModel.findById(a.employee).exec();
    await a.deleteOne();
    const shift = e?.shift
      ? await this.shiftModel.findById(e.shift).exec()
      : null;
    if (e && shift) await this.processEmployee(e, shift, a.date, a.date);
    return (
      (await this.attendanceModel
        .findOne({ employee: a.employee, date: a.date })
        .exec()) ?? { deleted: true }
    );
  }

  private manualFields(
    dto: {
      status: AttendanceStatus;
      checkIn?: string | null;
      checkOut?: string | null;
      note?: string;
    },
    shift: Shift | null,
    date: string,
  ) {
    const checkIn = dto.checkIn ? new Date(dto.checkIn) : null;
    const checkOut = dto.checkOut ? new Date(dto.checkOut) : null;
    if (checkIn && checkOut && checkOut <= checkIn) {
      throw new BadRequestException('checkOut must be after checkIn');
    }
    const w = shift ? shiftWindow(shift, date) : null;
    const worked = checkIn && checkOut ? minutesBetween(checkIn, checkOut) : 0;
    const late =
      w && checkIn ? Math.max(0, minutesBetween(w.start, checkIn)) : 0;
    return {
      status: dto.status,
      checkIn,
      checkOut,
      workedMinutes: worked,
      lateMinutes:
        dto.status === AttendanceStatus.Late ||
        dto.status === AttendanceStatus.HalfDay
          ? late
          : 0,
      earlyLeaveMinutes:
        w && checkOut ? Math.max(0, minutesBetween(checkOut, w.end)) : 0,
      overtimeMinutes:
        w && checkOut ? Math.max(0, minutesBetween(w.end, checkOut)) : 0,
      missingCheckOut: !!checkIn && !checkOut,
      note: dto.note,
    };
  }

  // ======================= Reports =======================

  /**
   * Month summary per employee (worked out fresh first):
   * present / late / half day / absent / leave / holiday / off counts.
   */
  async summary(month: string, scope: Scope & { employee?: string }) {
    const { from, to } = monthDays(month);
    const end = to < todayPkt() ? to : todayPkt();
    if (from <= end) {
      await this.process({ from, to: end, ...scope });
    }
    const match: Record<string, unknown> = { date: { $gte: from, $lte: to } };
    if (scope.branch) match.branch = new Types.ObjectId(scope.branch);
    if (scope.employee) match.employee = new Types.ObjectId(scope.employee);
    const count = (s: AttendanceStatus) => ({
      $sum: { $cond: [{ $eq: ['$status', s] }, 1, 0] },
    });
    const rows = await this.attendanceModel
      .aggregate<Record<string, unknown>>([
        { $match: match },
        {
          $group: {
            _id: '$employee',
            present: count(AttendanceStatus.Present),
            late: count(AttendanceStatus.Late),
            halfDay: count(AttendanceStatus.HalfDay),
            absent: count(AttendanceStatus.Absent),
            leave: count(AttendanceStatus.Leave),
            holiday: count(AttendanceStatus.Holiday),
            weeklyOff: count(AttendanceStatus.WeeklyOff),
            lateMinutes: { $sum: '$lateMinutes' },
            workedMinutes: { $sum: '$workedMinutes' },
            overtimeMinutes: { $sum: '$overtimeMinutes' },
            missingCheckOut: { $sum: { $cond: ['$missingCheckOut', 1, 0] } },
            workedOnOffDay: { $sum: { $cond: ['$workedOnOffDay', 1, 0] } },
          },
        },
        {
          $lookup: {
            from: this.employeeModel.collection.name,
            localField: '_id',
            foreignField: '_id',
            pipeline: [
              {
                $project: {
                  name: 1,
                  designation: 1,
                  deviceUserId: 1,
                  branch: 1,
                },
              },
            ],
            as: 'employee',
          },
        },
        { $unwind: '$employee' },
        { $sort: { 'employee.name': 1 } },
        { $project: { _id: 0 } },
      ])
      .exec();
    return { month, from, to, employees: rows };
  }

  /**
   * Attendance figures payroll needs for one employee and month, or null
   * when attendance is not tracked for them (no shift).
   */
  async monthTotals(employeeId: Types.ObjectId, month: string) {
    const e = await this.employeeModel.findById(employeeId).exec();
    const shift = e?.shift
      ? await this.shiftModel.findById(e.shift).exec()
      : null;
    if (!e || !shift) return null;
    const { from, to } = monthDays(month);
    const end = to < todayPkt() ? to : todayPkt();
    if (from <= end) await this.processEmployee(e, shift, from, end);
    const rows = await this.attendanceModel
      .find({ employee: e._id, date: { $gte: from, $lte: to } })
      .select('status')
      .exec();
    const n = (s: AttendanceStatus) =>
      rows.filter((r) => r.status === s).length;
    const lateCount = n(AttendanceStatus.Late);
    return {
      absentDays: n(AttendanceStatus.Absent),
      halfDays: n(AttendanceStatus.HalfDay),
      lateCount,
      lateDeductionDays:
        shift.latesPerDayDeduction > 0
          ? Math.floor(lateCount / shift.latesPerDayDeduction)
          : 0,
    };
  }

  // ======================= Helpers =======================

  private async getEmployee(id: string, scope: Scope) {
    const e = await this.employeeModel.findById(id).exec();
    if (!e || (scope.branch && String(e.branch) !== scope.branch)) {
      throw new NotFoundException(`Employee ${id} not found`);
    }
    return e;
  }
}
