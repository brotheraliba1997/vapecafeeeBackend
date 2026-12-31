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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttendanceExcelService = void 0;
const common_1 = require("@nestjs/common");
const workbook_1 = require("../excel/workbook");
const attendance_service_1 = require("./attendance.service");
const attendance_schemas_1 = require("./schemas/attendance.schemas");
const attendance_time_1 = require("./attendance-time");
const pad = (n) => String(n).padStart(2, '0');
function parseTime(v) {
    if (v instanceof Date) {
        return v.getUTCHours() * 3600 + v.getUTCMinutes() * 60 + v.getUTCSeconds();
    }
    if (typeof v === 'number' && v >= 0 && v < 1)
        return Math.round(v * 86400);
    if (typeof v !== 'string')
        return null;
    const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i.exec(v.trim());
    if (!m)
        return null;
    let h = Number(m[1]);
    const ampm = m[4]?.toUpperCase();
    if (ampm === 'PM' && h < 12)
        h += 12;
    if (ampm === 'AM' && h === 12)
        h = 0;
    if (h > 23)
        return null;
    return h * 3600 + Number(m[2]) * 60 + Number(m[3] ?? 0);
}
function parseDateTime(v) {
    if (v instanceof Date) {
        return {
            date: v.toISOString().slice(0, 10),
            seconds: v.getUTCHours() * 3600 + v.getUTCMinutes() * 60 + v.getUTCSeconds(),
        };
    }
    if (typeof v !== 'string')
        return null;
    const s = v.trim();
    let date;
    let rest = '';
    let m = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](.*))?$/.exec(s);
    if (m) {
        date = `${m[1]}-${pad(+m[2])}-${pad(+m[3])}`;
        rest = m[4] ?? '';
    }
    else {
        m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})(?:\s+(.*))?$/.exec(s);
        if (m) {
            date = `${m[3]}-${pad(+m[2])}-${pad(+m[1])}`;
            rest = m[4] ?? '';
        }
    }
    if (!date || isNaN(Date.parse(`${date}T00:00:00Z`)))
        return null;
    const seconds = rest ? parseTime(rest.replace(/Z$/, '')) : 0;
    if (seconds == null)
        return null;
    return { date, seconds };
}
let AttendanceExcelService = class AttendanceExcelService {
    attendance;
    constructor(attendance) {
        this.attendance = attendance;
    }
    template() {
        const wb = (0, workbook_1.newWorkbook)();
        (0, workbook_1.addSheet)(wb, 'Punches', [
            { header: 'Employee ID', key: 'id', width: 14, format: workbook_1.TEXT },
            { header: 'Date Time', key: 'time', width: 22 },
        ], [
            { id: '7', time: '2026-12-28 09:58' },
            { id: '7', time: '2026-12-28 22:04' },
        ]);
        (0, workbook_1.addSheet)(wb, 'How to fill', [{ header: 'Instructions', key: 'text', width: 100 }], [
            'One row per punch (check-in or check-out). Delete the example rows.',
            'Employee ID = the ID used on the attendance machine (set it on the employee as "Machine ID").',
            'Date Time like 2026-12-28 09:58 or 28/12/2026 9:58 AM (Pakistan time).',
            'Instead of "Date Time" you can use two columns named "Date" and "Time".',
            'The first punch of the day is check-in, the last is check-out. Repeated punches are ignored.',
            'Upload with ?dryRun=true first to check the file without saving anything.',
        ].map((text) => ({ text })));
        return (0, workbook_1.toFile)(wb, 'attendance-punches-template.xlsx');
    }
    async importPunches(file, branch, userId, dryRun) {
        const sheet = await (0, workbook_1.readSheet)(file);
        if (!sheet.length)
            throw new common_1.BadRequestException('The sheet has no rows');
        const errors = new workbook_1.RowErrors();
        const punches = [];
        for (const { rowNumber: r, data } of sheet) {
            const id = errors.text(r, data, 'employeeid', 'Employee ID', true);
            let wall = null;
            if (data.datetime != null && data.datetime !== '') {
                wall = parseDateTime(data.datetime);
            }
            else if (data.date != null && data.date !== '') {
                const d = parseDateTime(data.date);
                const t = parseTime(data.time);
                wall = d && t != null ? { date: d.date, seconds: t } : null;
            }
            if (!wall) {
                errors.add(r, 'Date/time missing or not understood (use 2026-12-28 09:58)');
                continue;
            }
            if (!id)
                continue;
            punches.push({
                deviceUserId: id.replace(/\.0+$/, ''),
                time: new Date((0, attendance_time_1.pktInstant)(wall.date, 0).getTime() + wall.seconds * 1000),
            });
        }
        errors.throwIfAny();
        if (dryRun) {
            return {
                dryRun: true,
                punches: punches.length,
                employeeIds: [...new Set(punches.map((p) => p.deviceUserId))].length,
            };
        }
        const result = await this.attendance.ingest(branch, punches, attendance_schemas_1.PunchSource.Excel, { userId });
        return { dryRun: false, ...result };
    }
    async exportMonth(month, branch) {
        const summary = await this.attendance.summary(month, { branch });
        const days = await this.attendance.findAll({
            branch,
            from: summary.from,
            to: summary.to,
        });
        const wb = (0, workbook_1.newWorkbook)();
        const hours = (m) => Math.round((Number(m) / 60) * 10) / 10;
        (0, workbook_1.addSheet)(wb, 'Summary', [
            { header: 'Employee', key: 'name', width: 26 },
            { header: 'Machine ID', key: 'id', width: 11 },
            { header: 'Present', key: 'present', width: 9 },
            { header: 'Late', key: 'late', width: 7 },
            { header: 'Half Day', key: 'halfDay', width: 9 },
            { header: 'Absent', key: 'absent', width: 8 },
            { header: 'Leave', key: 'leave', width: 7 },
            { header: 'Holiday', key: 'holiday', width: 8 },
            { header: 'Weekly Off', key: 'weeklyOff', width: 10 },
            { header: 'Late (min)', key: 'lateMinutes', width: 10 },
            { header: 'Worked (hrs)', key: 'worked', width: 12 },
            { header: 'Overtime (hrs)', key: 'overtime', width: 13 },
            { header: 'No Check-out', key: 'missingCheckOut', width: 12 },
        ], summary.employees.map((r) => {
            const e = r.employee;
            return {
                ...r,
                name: e.name,
                id: e.deviceUserId ?? '',
                worked: hours(r.workedMinutes),
                overtime: hours(r.overtimeMinutes),
            };
        }));
        const time = (d) => d
            ? new Date(d.getTime() + 5 * 3600 * 1000).toISOString().slice(11, 16)
            : '';
        (0, workbook_1.addSheet)(wb, 'Daily', [
            { header: 'Date', key: 'date', width: 12 },
            { header: 'Employee', key: 'name', width: 26 },
            { header: 'Status', key: 'status', width: 11 },
            { header: 'In', key: 'in', width: 7 },
            { header: 'Out', key: 'out', width: 7 },
            { header: 'Late (min)', key: 'lateMinutes', width: 10 },
            { header: 'Worked (hrs)', key: 'worked', width: 12 },
            { header: 'Leave / Holiday', key: 'reason', width: 18 },
            { header: 'Edited by hand', key: 'manual', width: 13 },
            { header: 'Note', key: 'note', width: 24 },
        ], [...days]
            .sort((a, b) => a.date.localeCompare(b.date))
            .map((a) => ({
            date: a.date,
            name: a.employee?.name ?? '',
            status: a.status,
            in: time(a.checkIn),
            out: time(a.checkOut),
            lateMinutes: a.lateMinutes,
            worked: hours(a.workedMinutes),
            reason: a.leaveTypeName ?? a.holidayName ?? '',
            manual: a.isManual ? 'Yes' : '',
            note: a.note ?? '',
        })));
        return (0, workbook_1.toFile)(wb, `attendance-${month}.xlsx`);
    }
};
exports.AttendanceExcelService = AttendanceExcelService;
exports.AttendanceExcelService = AttendanceExcelService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [attendance_service_1.AttendanceService])
], AttendanceExcelService);
//# sourceMappingURL=attendance-excel.service.js.map