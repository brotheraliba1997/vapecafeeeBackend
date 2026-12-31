import { BadRequestException } from '@nestjs/common';

/** Pakistan time is UTC+5 all year (no daylight saving). */
export const PKT_OFFSET_MIN = 300;
const MIN = 60 * 1000;
const DAY_MS = 24 * 60 * MIN;

/** "HH:mm" -> minutes after midnight. */
export const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** YYYY-MM-DD (Pakistan) of an instant. */
export function pktDate(d: Date): string {
  return new Date(d.getTime() + PKT_OFFSET_MIN * MIN)
    .toISOString()
    .slice(0, 10);
}

export const todayPkt = () => pktDate(new Date());

/** UTC instant of a Pakistan wall-clock time on a day. */
export function pktInstant(date: string, minutes: number): Date {
  return new Date(
    Date.parse(`${date}T00:00:00.000Z`) + (minutes - PKT_OFFSET_MIN) * MIN,
  );
}

/** 0 = Sunday ... 6 = Saturday */
export const weekday = (date: string) =>
  new Date(`${date}T00:00:00.000Z`).getUTCDay();

export function addDays(date: string, n: number): string {
  return new Date(Date.parse(`${date}T00:00:00.000Z`) + n * DAY_MS)
    .toISOString()
    .slice(0, 10);
}

/** Every day from `from` to `to`, both included (max 400 days). */
export function eachDay(from: string, to: string): string[] {
  if (from > to) throw new BadRequestException('"from" is after "to"');
  const days: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) {
    days.push(d);
    if (days.length > 400) {
      throw new BadRequestException('Date range is too long (max 400 days)');
    }
  }
  return days;
}

/** First and last day of a YYYY-MM month. */
export function monthDays(month: string): { from: string; to: string } {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
    throw new BadRequestException('"month" must look like 2026-12');
  }
  const [y, m] = month.split('-').map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return {
    from: `${month}-01`,
    to: `${month}-${String(last).padStart(2, '0')}`,
  };
}

export const minutesBetween = (a: Date, b: Date) =>
  Math.round((b.getTime() - a.getTime()) / MIN);
