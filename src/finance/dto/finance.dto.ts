import { OmitType, PartialType } from '@nestjs/mapped-types';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Min,
} from 'class-validator';
import {
  BillType,
  Frequency,
  PaymentMethod,
  TxnType,
} from '../schemas/finance.schemas';

// ---------- Categories ----------

export class CreateFinanceCategoryDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEnum(TxnType)
  type: TxnType;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateFinanceCategoryDto extends PartialType(
  OmitType(CreateFinanceCategoryDto, ['type'] as const),
) {}

// ---------- Transactions ----------

export class CreateTransactionDto {
  @IsEnum(TxnType)
  type: TxnType;

  @IsMongoId()
  category: string;

  /** Branch-bound users: always their own branch. */
  @IsOptional()
  @IsMongoId()
  branch?: string;

  @IsNumber()
  @Min(0.01)
  amount: number;

  @IsOptional()
  @IsDateString()
  date?: string;

  @IsOptional()
  @IsEnum(PaymentMethod)
  paymentMethod?: PaymentMethod;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  reference?: string;
}

export class UpdateTransactionDto extends PartialType(
  OmitType(CreateTransactionDto, ['type', 'branch'] as const),
) {}

// ---------- Recurring ----------

export class CreateRecurringDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  /** An expense category id. */
  @IsMongoId()
  category: string;

  @IsOptional()
  @IsMongoId()
  branch?: string;

  @IsNumber()
  @Min(0.01)
  amount: number;

  @IsEnum(Frequency)
  frequency: Frequency;

  /** YYYY-MM-DD: first due date. Past dates are caught up automatically. */
  @IsDateString()
  startDate: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsEnum(PaymentMethod)
  paymentMethod?: PaymentMethod;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

/** Changing frequency/start date is not allowed; end it and create a new one. */
export class UpdateRecurringDto extends PartialType(
  OmitType(CreateRecurringDto, ['frequency', 'startDate', 'branch'] as const),
) {}

// ---------- Bills ----------

export class CreateBillDto {
  @IsOptional()
  @IsMongoId()
  branch?: string;

  @IsEnum(BillType)
  billType: BillType;

  @IsOptional()
  @IsString()
  provider?: string;

  @IsOptional()
  @IsString()
  accountNumber?: string;

  @IsOptional()
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, {
    message: 'billingMonth must look like 2026-12',
  })
  billingMonth?: string;

  @IsNumber()
  @Min(0.01)
  amount: number;

  @IsOptional()
  @IsDateString()
  dueDate?: string;

  /**
   * Prepaid meter recharge. It is recorded as paid straight away (with
   * paymentMethod/paidDate), so the expense is booked immediately.
   */
  @IsOptional()
  @IsBoolean()
  isPrepaid?: boolean;

  @IsOptional()
  @IsNumber()
  @Min(0)
  units?: number;

  @IsOptional()
  @IsString()
  token?: string;

  @IsOptional()
  @IsEnum(PaymentMethod)
  paymentMethod?: PaymentMethod;

  @IsOptional()
  @IsDateString()
  paidDate?: string;

  @IsOptional()
  @IsString()
  note?: string;
}

/** Only unpaid bills can be edited. */
export class UpdateBillDto extends PartialType(
  OmitType(CreateBillDto, [
    'branch',
    'isPrepaid',
    'paymentMethod',
    'paidDate',
  ] as const),
) {}

export class PayBillDto {
  @IsOptional()
  @IsEnum(PaymentMethod)
  paymentMethod?: PaymentMethod;

  @IsOptional()
  @IsDateString()
  paidDate?: string;

  /** Prepaid only: token received after payment. */
  @IsOptional()
  @IsString()
  token?: string;
}
