import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  ValidateNested,
} from 'class-validator';
import { LineItemDto } from '../../common/dto/line-item.dto';

export class SaleLineItemDto extends LineItemDto {
  /** Scanned serials, one per unit; required for serial-tracked products. */
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(500)
  @IsString({ each: true })
  serials?: string[];
}

export class CreateSaleDto {
  /** Branch of the sale (branch-bound users: their own branch). */
  @IsOptional()
  @IsMongoId()
  branch?: string;

  @IsOptional()
  @IsString()
  customerName?: string;

  @IsOptional()
  @IsString()
  customerPhone?: string;

  /** unitPrice defaults to the product's salePrice. */
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => SaleLineItemDto)
  items: SaleLineItemDto[];

  /** Extra manual discount, applied after offers. */
  @IsOptional()
  @IsNumber()
  @Min(0)
  discount?: number;

  /** Set false to skip automatic offers on this sale (default true). */
  @IsOptional()
  @IsBoolean()
  applyOffers?: boolean;

  /** Payment method id from GET /payment-methods. Omit for Cash. */
  @IsOptional()
  @IsMongoId()
  paymentMethod?: string;

  /** Card approval code / wallet transaction id / cheque no. */
  @IsOptional()
  @IsString()
  paymentReference?: string;

  /** Cash given by the customer; the response shows changeDue. */
  @IsOptional()
  @IsNumber()
  @Min(0)
  amountTendered?: number;

  /** Registered customer id (required for Udhaar / credit). */
  @IsOptional()
  @IsMongoId()
  customer?: string;

  @IsOptional()
  @IsDateString()
  date?: string;

  @IsOptional()
  @IsString()
  note?: string;
}
