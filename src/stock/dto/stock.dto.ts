import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsInt,
  IsMongoId,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';

export class TransferItemDto {
  @IsMongoId()
  product: string;

  @IsInt()
  @Min(1)
  quantity: number;
}

export class CreateTransferDto {
  /** Branch-bound users can only send from their own branch. */
  @IsOptional()
  @IsMongoId()
  fromBranch?: string;

  @IsMongoId()
  toBranch: string;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => TransferItemDto)
  items: TransferItemDto[];

  @IsOptional()
  @IsDateString()
  date?: string;

  @IsOptional()
  @IsString()
  note?: string;
}

export class CountItemDto {
  @IsMongoId()
  product: string;

  @IsInt()
  @Min(0)
  countedQty: number;
}

export class CreateStockCountDto {
  @IsOptional()
  @IsMongoId()
  branch?: string;

  /** Only the products you counted; others are left unchanged. */
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CountItemDto)
  items: CountItemDto[];

  @IsOptional()
  @IsDateString()
  date?: string;

  @IsOptional()
  @IsString()
  note?: string;
}
