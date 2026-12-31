import { PartialType } from '@nestjs/mapped-types';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';
import { AttendanceStatus } from '../schemas/attendance.schemas';

const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

// ---------- Shifts ----------

export class CreateShiftDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  /** "10:00" (24-hour, Pakistan time) */
  @Matches(HHMM, { message: 'startTime must be HH:mm, e.g. 10:00' })
  startTime: string;

  /** "22:00"; earlier than startTime = ends after midnight */
  @Matches(HHMM, { message: 'endTime must be HH:mm, e.g. 22:00' })
  endTime: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(240)
  graceMinutes?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  halfDayLateMinutes?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  halfDayWorkMinutes?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  latesPerDayDeduction?: number;

  /** 0 = Sunday ... 6 = Saturday */
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(7)
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(6, { each: true })
  weeklyOffDays?: number[];

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateShiftDto extends PartialType(CreateShiftDto) {}

// ---------- Holidays ----------

export class CreateHolidayDto {
  @Matches(DAY, { message: 'date must be YYYY-MM-DD' })
  date: string;

  @IsString()
  @IsNotEmpty()
  name: string;

  /** Omit (or null) for all branches. */
  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
  @IsMongoId()
  branch?: string | null;
}

export class UpdateHolidayDto extends PartialType(CreateHolidayDto) {}

// ---------- Machines ----------

export class CreateDeviceDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  serialNumber: string;

  @IsOptional()
  @IsMongoId()
  branch?: string;

  @IsOptional()
  @IsInt()
  @Min(-720)
  @Max(840)
  utcOffsetMinutes?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateDeviceDto extends PartialType(CreateDeviceDto) {}

// ---------- Punches ----------

/** A punch entered by hand (machine was down, forgot to punch...). */
export class ManualPunchDto {
  @IsMongoId()
  employee: string;

  /** ISO date-time, e.g. 2026-12-28T10:05:00+05:00 */
  @IsDateString()
  time: string;

  @IsOptional()
  @IsString()
  note?: string;
}

// ---------- Daily attendance ----------

export class ProcessDto {
  @Matches(DAY, { message: 'from must be YYYY-MM-DD' })
  from: string;

  @Matches(DAY, { message: 'to must be YYYY-MM-DD' })
  to: string;

  @IsOptional()
  @IsMongoId()
  branch?: string;

  @IsOptional()
  @IsMongoId()
  employee?: string;
}

const STATUSES = Object.values(AttendanceStatus);

/** Sets a day by hand; automatic processing will not change it again. */
export class ManualAttendanceDto {
  @IsMongoId()
  employee: string;

  @Matches(DAY, { message: 'date must be YYYY-MM-DD' })
  date: string;

  @IsIn(STATUSES)
  status: AttendanceStatus;

  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
  @IsDateString()
  checkIn?: string | null;

  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
  @IsDateString()
  checkOut?: string | null;

  @IsOptional()
  @IsString()
  note?: string;
}

export class UpdateAttendanceDto {
  @IsOptional()
  @IsIn(STATUSES)
  status?: AttendanceStatus;

  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
  @IsDateString()
  checkIn?: string | null;

  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
  @IsDateString()
  checkOut?: string | null;

  @IsOptional()
  @IsString()
  note?: string;
}
