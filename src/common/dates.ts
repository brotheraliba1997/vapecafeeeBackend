import { BadRequestException } from '@nestjs/common';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Parses YYYY-MM-DD as a UTC midnight date. */
export function parseDay(value: string, name: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}/.test(value)) {
    throw new BadRequestException(`"${name}" must be a date (YYYY-MM-DD)`);
  }
  const d = new Date(value.slice(0, 10) + 'T00:00:00.000Z');
  if (isNaN(d.getTime())) {
    throw new BadRequestException(`"${name}" must be a valid date`);
  }
  return d;
}

/** Whole days from `from` to `to`, both included. */
export function daysInclusive(from: Date, to: Date): number {
  return Math.round((to.getTime() - from.getTime()) / DAY_MS) + 1;
}

/** First and last day (UTC) of a YYYY-MM month. */
export function monthBounds(month: string): { start: Date; end: Date } {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    throw new BadRequestException('"month" must look like 2026-12');
  }
  const [y, m] = month.split('-').map(Number);
  const start = new Date(Date.UTC(y, m - 1, 1));
  const end = new Date(Date.UTC(y, m, 0));
  return { start, end };
}

/** Days of [from, to] that fall inside [start, end], both inclusive. */
export function overlapDays(
  from: Date,
  to: Date,
  start: Date,
  end: Date,
): number {
  const a = Math.max(from.getTime(), start.getTime());
  const b = Math.min(to.getTime(), end.getTime());
  return b < a ? 0 : Math.round((b - a) / DAY_MS) + 1;
}
