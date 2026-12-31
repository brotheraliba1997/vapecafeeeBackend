"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dateRangeFilter = dateRangeFilter;
const common_1 = require("@nestjs/common");
function dateRangeFilter(query) {
    if (!query.from && !query.to)
        return {};
    const date = {};
    if (query.from)
        date.$gte = parseDate(query.from, 'from');
    if (query.to) {
        const to = parseDate(query.to, 'to');
        if (/^\d{4}-\d{2}-\d{2}$/.test(query.to))
            to.setUTCHours(23, 59, 59, 999);
        date.$lte = to;
    }
    return { date };
}
function parseDate(value, name) {
    const d = new Date(value);
    if (isNaN(d.getTime())) {
        throw new common_1.BadRequestException(`"${name}" must be a valid date`);
    }
    return d;
}
//# sourceMappingURL=date-range.js.map