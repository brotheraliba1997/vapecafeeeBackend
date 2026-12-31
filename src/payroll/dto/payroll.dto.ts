import {
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Min,
} from 'class-validator';

export class GeneratePayrollDto {
  /** YYYY-MM */
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
    message: 'month must look like 2026-12',
  })
  month: string;

  /** One branch only; omit for all branches you can access. */
  @IsOptional()
  @IsMongoId()
  branch?: string;
}

export class UpdatePayslipDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  allowance?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  bonus?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  otherDeduction?: number;

  @IsOptional()
  @IsString()
  note?: string;
}
