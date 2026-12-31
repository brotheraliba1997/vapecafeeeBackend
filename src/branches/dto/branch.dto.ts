import { PartialType } from '@nestjs/mapped-types';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreateBranchDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  code: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateBranchDto extends PartialType(CreateBranchDto) {}

export class BranchFbrDto {
  @IsBoolean()
  fbrEnabled: boolean;

  /** Required to enable. */
  @IsOptional()
  @IsInt()
  @Min(1)
  fbrPosId?: number;

  /** Cloud API token for this POS. Omit to keep the saved one (or use FBR_TOKEN from .env). */
  @IsOptional()
  @IsString()
  fbrToken?: string;
}
