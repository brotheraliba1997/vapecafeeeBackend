import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { LineItemDto } from '../../common/dto/line-item.dto';

export class CreatePurchaseDto {
  /** Branch receiving the stock (branch-bound users: their own branch). */
  @IsOptional()
  @IsMongoId()
  branch?: string;

  @IsString()
  @IsNotEmpty()
  supplierName: string;

  @IsOptional()
  @IsString()
  supplierPhone?: string;

  /** unitPrice here is the cost per unit; defaults to the product's costPrice. */
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => LineItemDto)
  items: LineItemDto[];

  @IsOptional()
  @IsNumber()
  @Min(0)
  discount?: number;

  @IsOptional()
  @IsDateString()
  date?: string;

  @IsOptional()
  @IsString()
  note?: string;
}
