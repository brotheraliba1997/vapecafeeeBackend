import { IsInt, IsMongoId, IsNumber, IsOptional, Min } from 'class-validator';

export class LineItemDto {
  @IsMongoId()
  product: string;

  @IsInt()
  @Min(1)
  quantity: number;

  /** Optional; defaults to the product's sale price (sales) or cost price (purchases). */
  @IsOptional()
  @IsNumber()
  @Min(0)
  unitPrice?: number;
}
