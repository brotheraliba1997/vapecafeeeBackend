"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseDay = parseDay;
exports.daysInclusive = daysInclusive;
exports.monthBounds = monthBounds;
exports.overlapDays = overlapDays;
const common_1 = require("@nestjs/common");
const DAY_MS = 24 * 60 * 60 * 1000;
function parseDay(value, name) {
    if (!/^\d{4}-\d{2}-\d{2}/.test(value)) {
        throw new common_1.BadRequestException(`"${name}" must be a date (YYYY-MM-DD)`);
    }
    const d = new Date(value.slice(0, 10) + 'T00:00:00.000Z');
    if (isNaN(d.getTime())) {
        throw new common_1.BadRequestException(`"${name}" must be a valid date`);
    }
    return d;
}
function daysInclusive(from, to) {
    return Math.round((to.getTime() - from.getTime()) / DAY_MS) + 1;
}
function monthBounds(month) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
        throw new common_1.BadRequestException('"month" must look like 2026-12');
    }
    const [y, m] = month.split('-').map(Number);
    const start = new Date(Date.UTC(y, m - 1, 1));
    const end = new Date(Date.UTC(y, m, 0));
    return { start, end };
}
function overlapDays(from, to, start, end) {
    const a = Math.max(from.getTime(), start.getTime());
    const b = Math.min(to.getTime(), end.getTime());
    return b < a ? 0 : Math.round((b - a) / DAY_MS) + 1;
}
//# sourceMappingURL=dates.js.map