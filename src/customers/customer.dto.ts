import { PartialType } from '@nestjs/mapped-types';
import {
  IsBoolean,
  IsDateString,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateIf,
} from 'class-validator';

export class CreateCustomerDto {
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
  ntn?: string;

  @IsOptional()
  @IsString()
  address?: string;

  /** null or omitted = no limit. */
  @IsOptional()
  @ValidateIf((_o, v) => v !== null)
  @IsNumber()
  @Min(0)
  creditLimit?: number | null;

  @IsOptional()
  @IsString()
  note?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateCustomerDto extends PartialType(CreateCustomerDto) {}

export class ReceivePaymentDto {
  @IsNumber()
  @Min(0.01)
  amount: number;

  /** A non-credit method (cash, card, JazzCash...). Omit for Cash. */
  @IsOptional()
  @IsMongoId()
  paymentMethod?: string;

  @IsOptional()
  @IsString()
  reference?: string;

  /** Branch receiving the money (branch-bound users: their own). */
  @IsOptional()
  @IsMongoId()
  branch?: string;

  @IsOptional()
  @IsDateString()
  date?: string;

  @IsOptional()
  @IsString()
  note?: string;
}
