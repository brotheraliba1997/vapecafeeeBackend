import { BadRequestException, Injectable } from '@nestjs/common';
import {
  addSheet,
  newWorkbook,
  readSheet,
  RowErrors,
  TEXT,
  toFile,
} from '../excel/workbook';
import { AttendanceService, IncomingPunch } from './attendance.service';
import { PunchSource } from './schemas/attendance.schemas';
import { pktInstant } from './attendance-time';

/** Wall-clock date + time as read from a sheet. */
interface WallClock {
  date: string;
  seconds: number;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Seconds after midnight from "09:58", "9:58:10 PM", a Date or a day fraction. */
function parseTime(v: unknown): number | null {
  if (v instanceof Date) {
    return v.getUTCHours() * 3600 + v.getUTCMinutes() * 60 + v.getUTCSeconds();
  }
  if (typeof v === 'number' && v >= 0 && v < 1) return Math.round(v * 86400);
  if (typeof v !== 'string') return null;
  const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i.exec(v.trim());
  if (!m) return null;
  let h = Number(m[1]);
  const ampm = m[4]?.toUpperCase();
  if (ampm === 'PM' && h < 12) h += 12;
  if (ampm === 'AM' && h === 12) h = 0;
  if (h > 23) return null;
  return h * 3600 + Number(m[2]) * 60 + Number(m[3] ?? 0);
}

/**
 * Date (and maybe time) from a cell: an Excel date, "2026-12-28 09:58",
 * or "28/12/2026 9:58 AM" (day first, as in Pakistan).
 */
function parseDateTime(v: unknown): WallClock | null {
  if (v instanceof Date) {
    return {
      date: v.toISOString().slice(0, 10),
      seconds:
        v.getUTCHours() * 3600 + v.getUTCMinutes() * 60 + v.getUTCSeconds(),
    };
  }
  if (typeof v !== 'string') return null;
  const s = v.trim();
  let date: string | undefined;
  let rest = '';
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](.*))?$/.exec(s);
  if (m) {
    date = `${m[1]}-${pad(+m[2])}-${pad(+m[3])}`;
    rest = m[4] ?? '';
  } else {
    m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})(?:\s+(.*))?$/.exec(s);
    if (m) {
      date = `${m[3]}-${pad(+m[2])}-${pad(+m[1])}`;
      rest = m[4] ?? '';
    }
  }
  if (!date || isNaN(Date.parse(`${date}T00:00:00Z`))) return null;
  const seconds = rest ? parseTime(rest.replace(/Z$/, '')) : 0;
  if (seconds == null) return null;
  return { date, seconds };
}

@Injectable()
export class AttendanceExcelService {
  constructor(private readonly attendance: AttendanceService) {}

  /** Sheet for punches exported from a machine (USB) or written by hand. */
  template() {
    const wb = newWorkbook();
    addSheet(
      wb,
      'Punches',
      [
        { header: 'Employee ID', key: 'id', width: 14, format: TEXT },
        { header: 'Date Time', key: 'time', width: 22 },
      ],
      [
        { id: '7', time: '2026-12-28 09:58' },
        { id: '7', time: '2026-12-28 22:04' },
      ],
    );
    addSheet(
      wb,
      'How to fill',
      [{ header: 'Instructions', key: 'text', width: 100 }],
      [
        'One row per punch (check-in or check-out). Delete the example rows.',
        'Employee ID = the ID used on the attendance machine (set it on the employee as "Machine ID").',
        'Date Time like 2026-12-28 09:58 or 28/12/2026 9:58 AM (Pakistan time).',
        'Instead of "Date Time" you can use two columns named "Date" and "Time".',
        'The first punch of the day is check-in, the last is check-out. Repeated punches are ignored.',
        'Upload with ?dryRun=true first to check the file without saving anything.',
      ].map((text) => ({ text })),
    );
    return toFile(wb, 'attendance-punches-template.xlsx');
  }

  async importPunches(
    file: Express.Multer.File | undefined,
    branch: string,
    userId: string,
    dryRun: boolean,
  ) {
    const sheet = await readSheet(file);
    if (!sheet.length) throw new BadRequestException('The sheet has no rows');
    const errors = new RowErrors();
    const punches: IncomingPunch[] = [];
    for (const { rowNumber: r, data } of sheet) {
      const id = errors.text(r, data, 'employeeid', 'Employee ID', true);
      let wall: WallClock | null = null;
      if (data.datetime != null && data.datetime !== '') {
        wall = parseDateTime(data.datetime);
      } else if (data.date != null && data.date !== '') {
        const d = parseDateTime(data.date);
        const t = parseTime(data.time);
        wall = d && t != null ? { date: d.date, seconds: t } : null;
      }
      if (!wall) {
        errors.add(
          r,
          'Date/time missing or not understood (use 2026-12-28 09:58)',
        );
        continue;
      }
      if (!id) continue;
      punches.push({
        deviceUserId: id.replace(/\.0+$/, ''),
        time: new Date(
          pktInstant(wall.date, 0).getTime() + wall.seconds * 1000,
        ),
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
    const result = await this.attendance.ingest(
      branch,
      punches,
      PunchSource.Excel,
      { userId },
    );
    return { dryRun: false, ...result };
  }

  /** Month report: summary per employee + every day. */
  async exportMonth(month: string, branch?: string) {
    const summary = await this.attendance.summary(month, { branch });
    const days = await this.attendance.findAll({
      branch,
      from: summary.from,
      to: summary.to,
    });
    const wb = newWorkbook();
    const hours = (m: unknown) => Math.round((Number(m) / 60) * 10) / 10;
    addSheet(
      wb,
      'Summary',
      [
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
      ],
      summary.employees.map((r) => {
        const e = r.employee as { name: string; deviceUserId?: string };
        return {
          ...r,
          name: e.name,
          id: e.deviceUserId ?? '',
          worked: hours(r.workedMinutes),
          overtime: hours(r.overtimeMinutes),
        };
      }),
    );
    const time = (d?: Date | null) =>
      d
        ? new Date(d.getTime() + 5 * 3600 * 1000).toISOString().slice(11, 16)
        : '';
    addSheet(
      wb,
      'Daily',
      [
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
      ],
      [...days]
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((a) => ({
          date: a.date,
          name: (a.employee as unknown as { name?: string } | null)?.name ?? '',
          status: a.status,
          in: time(a.checkIn),
          out: time(a.checkOut),
          lateMinutes: a.lateMinutes,
          worked: hours(a.workedMinutes),
          reason: a.leaveTypeName ?? a.holidayName ?? '',
          manual: a.isManual ? 'Yes' : '',
          note: a.note ?? '',
        })),
    );
    return toFile(wb, `attendance-${month}.xlsx`);
  }
}
