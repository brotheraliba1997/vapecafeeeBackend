import {
  IsDateString,
  IsEnum,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { LoanType } from '../schemas/loan.schema';

export class CreateLoanDto {
  @IsEnum(LoanType)
  type: LoanType;

  @IsMongoId()
  employee: string;

  @IsNumber()
  @Min(1)
  amount: number;

  /** Monthly deduction for loans (required). Ignored for advances. */
  @IsOptional()
  @IsNumber()
  @Min(1)
  installmentAmount?: number;

  @IsOptional()
  @IsDateString()
  date?: string;

  @IsOptional()
  @IsString()
  reason?: string;
}

export class RepaymentDto {
  @IsNumber()
  @Min(0.01)
  amount: number;

  @IsOptional()
  @IsDateString()
  date?: string;

  @IsOptional()
  @IsString()
  note?: string;
}
