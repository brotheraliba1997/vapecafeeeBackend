import { OmitType, PartialType } from '@nestjs/mapped-types';
import {
  IsBoolean,
  IsDateString,
  IsIn,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { PaymentMethod } from '../../finance/schemas/finance.schemas';
import { PartnerEntryType, ShareMode } from '../schemas/partner.schemas';

export class CreatePartnerDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsOptional()
  @IsString()
  cnic?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdatePartnerDto extends PartialType(CreatePartnerDto) {}

export class CreatePartnershipDto {
  @IsMongoId()
  partner: string;

  @IsMongoId()
  branch: string;

  /** Needed for "fixed" mode branches; ignored in "investment" mode. */
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  sharePercent?: number;
}

export class UpdatePartnershipDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  sharePercent?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class CreatePartnerEntryDto {
  @IsMongoId()
  partner: string;

  @IsMongoId()
  branch: string;

  /** investment | withdrawal | expense. Profit/loss come only from distributions. */
  @IsIn([
    PartnerEntryType.Investment,
    PartnerEntryType.Withdrawal,
    PartnerEntryType.Expense,
  ])
  type: PartnerEntryType;

  @IsNumber()
  @Min(0.01)
  amount: number;

  @IsOptional()
  @IsDateString()
  date?: string;

  @IsOptional()
  @IsString()
  description?: string;

  /** Required for "expense": the expense category it is booked under. */
  @IsOptional()
  @IsMongoId()
  category?: string;

  @IsOptional()
  @IsIn(Object.values(PaymentMethod))
  paymentMethod?: PaymentMethod;
}

export class UpdatePartnerEntryDto extends PartialType(
  OmitType(CreatePartnerEntryDto, [
    'partner',
    'branch',
    'type',
    'category',
    'paymentMethod',
  ] as const),
) {}

export class SetShareModeDto {
  @IsMongoId()
  branch: string;

  /** "fixed" = agreed %, "investment" = % by money put in. */
  @IsIn([ShareMode.Fixed, ShareMode.Investment])
  shareMode: ShareMode;
}

export class CreateDistributionDto {
  @IsMongoId()
  branch: string;

  /** YYYY-MM-DD */
  @IsDateString()
  fromDate: string;

  /** YYYY-MM-DD */
  @IsDateString()
  toDate: string;

  @IsOptional()
  @IsString()
  note?: string;
}
