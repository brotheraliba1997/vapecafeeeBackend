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
var AttendanceService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttendanceService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const attendance_schemas_1 = require("./schemas/attendance.schemas");
const attendance_time_1 = require("./attendance-time");
const attendance_setup_service_1 = require("./attendance-setup.service");
const employee_schema_1 = require("../employees/schemas/employee.schema");
const leave_schema_1 = require("../leaves/schemas/leave.schema");
const HOUR = 60;
const WINDOW_BEFORE_MIN = 4 * HOUR;
const WINDOW_AFTER_MIN = 20 * HOUR;
const AUTO_EVERY_MS = 60 * 60 * 1000;
function shiftWindow(shift, date) {
    const startMin = (0, attendance_time_1.toMinutes)(shift.startTime);
    let endMin = (0, attendance_time_1.toMinutes)(shift.endTime);
    if (endMin <= startMin)
        endMin += 24 * HOUR;
    return {
        start: (0, attendance_time_1.pktInstant)(date, startMin),
        end: (0, attendance_time_1.pktInstant)(date, endMin),
        from: (0, attendance_time_1.pktInstant)(date, startMin - WINDOW_BEFORE_MIN),
        to: (0, attendance_time_1.pktInstant)(date, startMin + WINDOW_AFTER_MIN),
    };
}
function workDayOf(time, shift) {
    const d = (0, attendance_time_1.pktDate)(time);
    return time < shiftWindow(shift, d).from ? (0, attendance_time_1.addDays)(d, -1) : d;
}
const isoDay = (d) => d.toISOString().slice(0, 10);
let AttendanceService = AttendanceService_1 = class AttendanceService {
    attendanceModel;
    punchModel;
    shiftModel;
    employeeModel;
    leaveModel;
    setup;
    logger = new common_1.Logger(AttendanceService_1.name);
    timer;
    constructor(attendanceModel, punchModel, shiftModel, employeeModel, leaveModel, setup) {
        this.attendanceModel = attendanceModel;
        this.punchModel = punchModel;
        this.shiftModel = shiftModel;
        this.employeeModel = employeeModel;
        this.leaveModel = leaveModel;
        this.setup = setup;
    }
    onApplicationBootstrap() {
        this.timer = setInterval(() => void this.autoProcess(), AUTO_EVERY_MS);
    }
    onModuleDestroy() {
        if (this.timer)
            clearInterval(this.timer);
    }
    async autoProcess() {
        try {
            const today = (0, attendance_time_1.todayPkt)();
            await this.process({ from: (0, attendance_time_1.addDays)(today, -1), to: today });
        }
        catch (err) {
            this.logger.error(`Attendance auto-process failed: ${String(err)}`);
        }
    }
    async ingest(branch, punches, source, extra = {}) {
        if (!punches.length)
            return { received: 0, saved: 0, unknownIds: [] };
        let saved = 0;
        try {
            const res = await this.punchModel.insertMany(punches.map((p) => ({
                branch,
                deviceUserId: p.deviceUserId,
                time: p.time,
                state: p.state,
                verifyMode: p.verifyMode,
                source,
                device: extra.device,
                addedBy: extra.userId,
            })), { ordered: false });
            saved = res.length;
        }
        catch (err) {
            const e = err;
            const errors = e.writeErrors ?? [];
            const onlyDuplicates = errors.length > 0 &&
                errors.every((w) => (w.err?.code ?? w.code) === 11000);
            if (!onlyDuplicates && e.code !== 11000)
                throw err;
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
            if (!shift)
                continue;
            const days = punches
                .filter((p) => p.deviceUserId === e.deviceUserId)
                .map((p) => workDayOf(p.time, shift));
            if (!days.length)
                continue;
            days.sort();
            await this.processEmployee(e, shift, days[0], days[days.length - 1]);
        }
        return {
            received: punches.length,
            saved,
            unknownIds: ids.filter((id) => !known.has(id)),
        };
    }
    async manualPunch(dto, userId, scope) {
        const e = await this.getEmployee(dto.employee, scope);
        const time = new Date(dto.time);
        const punch = await this.punchModel.create({
            branch: e.branch,
            employee: e._id,
            deviceUserId: null,
            time,
            source: attendance_schemas_1.PunchSource.Manual,
            note: dto.note,
            addedBy: userId,
        });
        await this.reprocessAround(e, time);
        return punch;
    }
    async findPunches(query) {
        const filter = {};
        if (query.branch)
            filter.branch = query.branch;
        if (query.employee) {
            const e = await this.getEmployee(query.employee, query);
            filter.$or = this.punchOwner(e);
        }
        if (query.from || query.to) {
            filter.time = {
                ...(query.from ? { $gte: (0, attendance_time_1.pktInstant)(query.from, 0) } : {}),
                ...(query.to ? { $lt: (0, attendance_time_1.pktInstant)((0, attendance_time_1.addDays)(query.to, 1), 0) } : {}),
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
    async removePunch(id, scope) {
        const p = await this.punchModel.findById(id).exec();
        if (!p || (scope.branch && String(p.branch) !== scope.branch)) {
            throw new common_1.NotFoundException(`Punch ${id} not found`);
        }
        await p.deleteOne();
        const e = p.employee
            ? await this.employeeModel.findById(p.employee).exec()
            : await this.employeeModel
                .findOne({ branch: p.branch, deviceUserId: p.deviceUserId })
                .exec();
        if (e)
            await this.reprocessAround(e, p.time);
    }
    async process(query) {
        (0, attendance_time_1.eachDay)(query.from, query.to);
        const filter = { shift: { $ne: null } };
        if (query.branch)
            filter.branch = query.branch;
        if (query.employee)
            filter._id = query.employee;
        const employees = await this.employeeModel.find(filter).exec();
        const shifts = new Map((await this.shiftModel.find().exec()).map((s) => [s.id, s]));
        let days = 0;
        for (const e of employees) {
            const shift = shifts.get(String(e.shift));
            if (!shift)
                continue;
            days += await this.processEmployee(e, shift, query.from, query.to);
        }
        return { employees: employees.length, days };
    }
    async processEmployee(e, shift, from, to) {
        const today = (0, attendance_time_1.todayPkt)();
        const join = isoDay(e.joinDate);
        const left = e.leftDate ? isoDay(e.leftDate) : undefined;
        const branch = String(e.branch);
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
        const days = (0, attendance_time_1.eachDay)(from, to).filter((d) => d >= join && (!left || d <= left) && d <= today);
        if (!days.length || !shift.isActive)
            return 0;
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
                status: leave_schema_1.LeaveStatus.Approved,
                fromDate: { $lte: new Date(`${last}T00:00:00.000Z`) },
                toDate: { $gte: new Date(`${first}T00:00:00.000Z`) },
            })
                .populate('leaveType', 'name')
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
        const ops = [];
        for (const date of days) {
            if (manualDays.has(date))
                continue;
            const w = shiftWindow(shift, date);
            const times = punches
                .filter((p) => p.time >= w.from && p.time < w.to)
                .map((p) => p.time);
            if (date === today && !times.length && new Date() < w.end)
                continue;
            const leave = leaves.find((l) => isoDay(l.fromDate) <= date && isoDay(l.toDate) >= date);
            const holidayName = holidays.get(date);
            const weeklyOff = shift.weeklyOffDays.includes((0, attendance_time_1.weekday)(date));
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
        if (ops.length)
            await this.attendanceModel.bulkWrite(ops);
        return ops.length;
    }
    evaluate(shift, w, times, day) {
        const record = {
            status: attendance_schemas_1.AttendanceStatus.Absent,
            checkIn: null,
            checkOut: null,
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
            const checkOut = times.length > 1 && (0, attendance_time_1.minutesBetween)(checkIn, lastPunch) >= 1
                ? lastPunch
                : null;
            record.checkIn = checkIn;
            record.checkOut = checkOut;
            record.missingCheckOut = !checkOut;
            const late = Math.max(0, (0, attendance_time_1.minutesBetween)(w.start, checkIn));
            if (checkOut) {
                record.workedMinutes = (0, attendance_time_1.minutesBetween)(checkIn, checkOut);
                record.earlyLeaveMinutes = Math.max(0, (0, attendance_time_1.minutesBetween)(checkOut, w.end));
                record.overtimeMinutes = Math.max(0, (0, attendance_time_1.minutesBetween)(w.end, checkOut));
            }
            if (offDay) {
                record.status = attendance_schemas_1.AttendanceStatus.Present;
                record.workedOnOffDay = true;
                return record;
            }
            record.lateMinutes = late > shift.graceMinutes ? late : 0;
            record.status = record.lateMinutes
                ? attendance_schemas_1.AttendanceStatus.Late
                : attendance_schemas_1.AttendanceStatus.Present;
            const halfByLate = shift.halfDayLateMinutes > 0 && late >= shift.halfDayLateMinutes;
            const halfByHours = !!checkOut &&
                shift.halfDayWorkMinutes > 0 &&
                record.workedMinutes < shift.halfDayWorkMinutes;
            if (halfByLate || halfByHours)
                record.status = attendance_schemas_1.AttendanceStatus.HalfDay;
            return record;
        }
        if (day.leaveTypeName)
            record.status = attendance_schemas_1.AttendanceStatus.Leave;
        else if (day.holidayName)
            record.status = attendance_schemas_1.AttendanceStatus.Holiday;
        else if (day.weeklyOff)
            record.status = attendance_schemas_1.AttendanceStatus.WeeklyOff;
        return record;
    }
    async reprocessAround(e, time) {
        const shift = e.shift
            ? await this.shiftModel.findById(e.shift).exec()
            : null;
        if (!shift)
            return;
        const day = workDayOf(time, shift);
        await this.processEmployee(e, shift, day, day);
    }
    punchOwner(e) {
        const owner = [{ employee: e._id }];
        if (e.deviceUserId) {
            owner.push({ branch: e.branch, deviceUserId: e.deviceUserId });
        }
        return owner;
    }
    findAll(query) {
        const filter = {};
        if (query.branch)
            filter.branch = query.branch;
        if (query.employee)
            filter.employee = query.employee;
        if (query.status) {
            if (!Object.values(attendance_schemas_1.AttendanceStatus).includes(query.status)) {
                throw new common_1.BadRequestException(`"status" must be one of: ${Object.values(attendance_schemas_1.AttendanceStatus).join(', ')}`);
            }
            filter.status = query.status;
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
    async findOne(id, scope) {
        const a = await this.attendanceModel.findById(id).exec();
        if (!a || (scope.branch && String(a.branch) !== scope.branch)) {
            throw new common_1.NotFoundException(`Attendance ${id} not found`);
        }
        await a.populate([
            { path: 'employee', select: 'name designation deviceUserId' },
            { path: 'shift', select: 'name startTime endTime' },
            { path: 'editedBy', select: 'name' },
        ]);
        return a;
    }
    async setManual(dto, userId, scope) {
        const e = await this.getEmployee(dto.employee, scope);
        const shift = e.shift
            ? await this.shiftModel.findById(e.shift).exec()
            : null;
        const fields = this.manualFields(dto, shift, dto.date);
        const a = await this.attendanceModel
            .findOneAndUpdate({ employee: e._id, date: dto.date }, {
            $set: {
                ...fields,
                branch: e.branch,
                shift: shift?._id,
                isManual: true,
                editedBy: userId,
            },
        }, { upsert: true, new: true, runValidators: true })
            .exec();
        return this.findOne(a.id, scope);
    }
    async update(id, dto, userId, scope) {
        const a = await this.findOne(id, scope);
        const shift = a.shift
            ? await this.shiftModel.findById(a.shift).exec()
            : null;
        const merged = {
            status: dto.status ?? a.status,
            checkIn: dto.checkIn !== undefined
                ? dto.checkIn
                : (a.checkIn?.toISOString() ?? null),
            checkOut: dto.checkOut !== undefined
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
    async reset(id, scope) {
        const a = await this.findOne(id, scope);
        const e = await this.employeeModel.findById(a.employee).exec();
        await a.deleteOne();
        const shift = e?.shift
            ? await this.shiftModel.findById(e.shift).exec()
            : null;
        if (e && shift)
            await this.processEmployee(e, shift, a.date, a.date);
        return ((await this.attendanceModel
            .findOne({ employee: a.employee, date: a.date })
            .exec()) ?? { deleted: true });
    }
    manualFields(dto, shift, date) {
        const checkIn = dto.checkIn ? new Date(dto.checkIn) : null;
        const checkOut = dto.checkOut ? new Date(dto.checkOut) : null;
        if (checkIn && checkOut && checkOut <= checkIn) {
            throw new common_1.BadRequestException('checkOut must be after checkIn');
        }
        const w = shift ? shiftWindow(shift, date) : null;
        const worked = checkIn && checkOut ? (0, attendance_time_1.minutesBetween)(checkIn, checkOut) : 0;
        const late = w && checkIn ? Math.max(0, (0, attendance_time_1.minutesBetween)(w.start, checkIn)) : 0;
        return {
            status: dto.status,
            checkIn,
            checkOut,
            workedMinutes: worked,
            lateMinutes: dto.status === attendance_schemas_1.AttendanceStatus.Late ||
                dto.status === attendance_schemas_1.AttendanceStatus.HalfDay
                ? late
                : 0,
            earlyLeaveMinutes: w && checkOut ? Math.max(0, (0, attendance_time_1.minutesBetween)(checkOut, w.end)) : 0,
            overtimeMinutes: w && checkOut ? Math.max(0, (0, attendance_time_1.minutesBetween)(w.end, checkOut)) : 0,
            missingCheckOut: !!checkIn && !checkOut,
            note: dto.note,
        };
    }
    async summary(month, scope) {
        const { from, to } = (0, attendance_time_1.monthDays)(month);
        const end = to < (0, attendance_time_1.todayPkt)() ? to : (0, attendance_time_1.todayPkt)();
        if (from <= end) {
            await this.process({ from, to: end, ...scope });
        }
        const match = { date: { $gte: from, $lte: to } };
        if (scope.branch)
            match.branch = new mongoose_2.Types.ObjectId(scope.branch);
        if (scope.employee)
            match.employee = new mongoose_2.Types.ObjectId(scope.employee);
        const count = (s) => ({
            $sum: { $cond: [{ $eq: ['$status', s] }, 1, 0] },
        });
        const rows = await this.attendanceModel
            .aggregate([
            { $match: match },
            {
                $group: {
                    _id: '$employee',
                    present: count(attendance_schemas_1.AttendanceStatus.Present),
                    late: count(attendance_schemas_1.AttendanceStatus.Late),
                    halfDay: count(attendance_schemas_1.AttendanceStatus.HalfDay),
                    absent: count(attendance_schemas_1.AttendanceStatus.Absent),
                    leave: count(attendance_schemas_1.AttendanceStatus.Leave),
                    holiday: count(attendance_schemas_1.AttendanceStatus.Holiday),
                    weeklyOff: count(attendance_schemas_1.AttendanceStatus.WeeklyOff),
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
    async monthTotals(employeeId, month) {
        const e = await this.employeeModel.findById(employeeId).exec();
        const shift = e?.shift
            ? await this.shiftModel.findById(e.shift).exec()
            : null;
        if (!e || !shift)
            return null;
        const { from, to } = (0, attendance_time_1.monthDays)(month);
        const end = to < (0, attendance_time_1.todayPkt)() ? to : (0, attendance_time_1.todayPkt)();
        if (from <= end)
            await this.processEmployee(e, shift, from, end);
        const rows = await this.attendanceModel
            .find({ employee: e._id, date: { $gte: from, $lte: to } })
            .select('status')
            .exec();
        const n = (s) => rows.filter((r) => r.status === s).length;
        const lateCount = n(attendance_schemas_1.AttendanceStatus.Late);
        return {
            absentDays: n(attendance_schemas_1.AttendanceStatus.Absent),
            halfDays: n(attendance_schemas_1.AttendanceStatus.HalfDay),
            lateCount,
            lateDeductionDays: shift.latesPerDayDeduction > 0
                ? Math.floor(lateCount / shift.latesPerDayDeduction)
                : 0,
        };
    }
    async getEmployee(id, scope) {
        const e = await this.employeeModel.findById(id).exec();
        if (!e || (scope.branch && String(e.branch) !== scope.branch)) {
            throw new common_1.NotFoundException(`Employee ${id} not found`);
        }
        return e;
    }
};
exports.AttendanceService = AttendanceService;
exports.AttendanceService = AttendanceService = AttendanceService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(attendance_schemas_1.Attendance.name)),
    __param(1, (0, mongoose_1.InjectModel)(attendance_schemas_1.Punch.name)),
    __param(2, (0, mongoose_1.InjectModel)(attendance_schemas_1.Shift.name)),
    __param(3, (0, mongoose_1.InjectModel)(employee_schema_1.Employee.name)),
    __param(4, (0, mongoose_1.InjectModel)(leave_schema_1.LeaveRequest.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        attendance_setup_service_1.AttendanceSetupService])
], AttendanceService);
//# sourceMappingURL=attendance.service.js.map