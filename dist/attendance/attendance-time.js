"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.minutesBetween = exports.weekday = exports.todayPkt = exports.toMinutes = exports.PKT_OFFSET_MIN = void 0;
exports.pktDate = pktDate;
exports.pktInstant = pktInstant;
exports.addDays = addDays;
exports.eachDay = eachDay;
exports.monthDays = monthDays;
const common_1 = require("@nestjs/common");
exports.PKT_OFFSET_MIN = 300;
const MIN = 60 * 1000;
const DAY_MS = 24 * 60 * MIN;
const toMinutes = (hhmm) => {
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
};
exports.toMinutes = toMinutes;
function pktDate(d) {
    return new Date(d.getTime() + exports.PKT_OFFSET_MIN * MIN)
        .toISOString()
        .slice(0, 10);
}
const todayPkt = () => pktDate(new Date());
exports.todayPkt = todayPkt;
function pktInstant(date, minutes) {
    return new Date(Date.parse(`${date}T00:00:00.000Z`) + (minutes - exports.PKT_OFFSET_MIN) * MIN);
}
const weekday = (date) => new Date(`${date}T00:00:00.000Z`).getUTCDay();
exports.weekday = weekday;
function addDays(date, n) {
    return new Date(Date.parse(`${date}T00:00:00.000Z`) + n * DAY_MS)
        .toISOString()
        .slice(0, 10);
}
function eachDay(from, to) {
    if (from > to)
        throw new common_1.BadRequestException('"from" is after "to"');
    const days = [];
    for (let d = from; d <= to; d = addDays(d, 1)) {
        days.push(d);
        if (days.length > 400) {
            throw new common_1.BadRequestException('Date range is too long (max 400 days)');
        }
    }
    return days;
}
function monthDays(month) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
        throw new common_1.BadRequestException('"month" must look like 2026-12');
    }
    const [y, m] = month.split('-').map(Number);
    const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
    return {
        from: `${month}-01`,
        to: `${month}-${String(last).padStart(2, '0')}`,
    };
}
const minutesBetween = (a, b) => Math.round((b.getTime() - a.getTime()) / MIN);
exports.minutesBetween = minutesBetween;
//# sourceMappingURL=attendance-time.js.map