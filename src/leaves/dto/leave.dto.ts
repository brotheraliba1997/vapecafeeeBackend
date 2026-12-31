import { PartialType } from '@nestjs/mapped-types';
import {
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
  ValidateIf,
} from 'class-validator';

export class CreateLeaveTypeDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  /** Days per year; null or omitted = no limit. */
  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
  @IsInt()
  @Min(0)
  yearlyQuota?: number | null;

  @IsOptional()
  @IsBoolean()
  isPaid?: boolean;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateLeaveTypeDto extends PartialType(CreateLeaveTypeDto) {}

export class ApplyLeaveDto {
  /**
   * Who the leave is for. Omit to apply for yourself (your login must be
   * linked to an employee). Applying for others needs leave.manage.
   */
  @IsOptional()
  @IsMongoId()
  employee?: string;

  @IsMongoId()
  leaveType: string;

  /** YYYY-MM-DD */
  @IsDateString()
  fromDate: string;

  /** YYYY-MM-DD, same calendar year as fromDate */
  @IsDateString()
  toDate: string;

  @IsOptional()
  @IsString()
  reason?: string;
}

export class ReviewLeaveDto {
  @IsIn(['approved', 'rejected'])
  status: 'approved' | 'rejected';

  @IsOptional()
  @IsString()
  note?: string;
}
