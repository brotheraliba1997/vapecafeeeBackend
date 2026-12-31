import { PartialType } from '@nestjs/mapped-types';
import {
  IsBoolean,
  IsDateString,
  IsIn,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateIf,
} from 'class-validator';

export class CreateEmployeeDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  cnic?: string;

  @IsOptional()
  @IsString()
  designation?: string;

  /** Branch-bound users: always their own branch. */
  @IsOptional()
  @IsMongoId()
  branch?: string;

  @IsDateString()
  joinDate: string;

  @IsNumber()
  @Min(0)
  monthlySalary: number;

  /** Link to a login account (user id); null to unlink. */
  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
  @IsMongoId()
  user?: string | null;

  /** ID in the attendance machine; null to clear. */
  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
  @IsString()
  @IsNotEmpty()
  deviceUserId?: string | null;

  /** Shift id from GET /attendance/shifts; null = attendance not tracked. */
  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
  @IsMongoId()
  shift?: string | null;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateEmployeeDto extends PartialType(CreateEmployeeDto) {}

/** Employee leaves the company. */
export class EmployeeExitDto {
  @IsIn(['resigned', 'terminated'])
  status: 'resigned' | 'terminated';

  /** Last working day (YYYY-MM-DD). */
  @IsDateString()
  leftDate: string;

  @IsOptional()
  @IsString()
  reason?: string;
}
