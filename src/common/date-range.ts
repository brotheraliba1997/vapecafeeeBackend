import { BadRequestException } from '@nestjs/common';

/** Builds a Mongo filter on `date` from ?from=YYYY-MM-DD&to=YYYY-MM-DD (inclusive). */
export function dateRangeFilter(query: { from?: string; to?: string }) {
  if (!query.from && !query.to) return {};
  const date: { $gte?: Date; $lte?: Date } = {};
  if (query.from) date.$gte = parseDate(query.from, 'from');
  if (query.to) {
    const to = parseDate(query.to, 'to');
    // A bare date like 2026-12-28 should include the whole day.
    if (/^\d{4}-\d{2}-\d{2}$/.test(query.to)) to.setUTCHours(23, 59, 59, 999);
    date.$lte = to;
  }
  return { date };
}

function parseDate(value: string, name: string): Date {
  const d = new Date(value);
  if (isNaN(d.getTime())) {
    throw new BadRequestException(`"${name}" must be a valid date`);
  }
  return d;
}
