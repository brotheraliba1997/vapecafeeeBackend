import {
  IsBoolean,
  IsInt,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  sku: string;

  /** Barcode / QR number from the product box (scanned). Send null to clear. */
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  barcode?: string | null;

  /** Category id from GET /categories. */
  @IsOptional()
  @IsMongoId()
  category?: string;

  @IsOptional()
  @IsString()
  brand?: string;

  /** FBR PCT code, e.g. "8543.4000". */
  @IsOptional()
  @IsString()
  pctCode?: string;

  /** Sales tax % included in the sale price (e.g. 18). */
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  taxRate?: number;

  @IsNumber()
  @Min(0)
  costPrice: number;

  @IsNumber()
  @Min(0)
  salePrice: number;

  /**
   * Opening stock in `branch`. Later changes go through purchases, sales,
   * transfers, stock counts or /adjust.
   */
  @IsOptional()
  @IsInt()
  @Min(0)
  openingStock?: number;

  /** Branch for the opening stock (branch-bound users: their own branch). */
  @IsOptional()
  @IsMongoId()
  branch?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  reorderLevel?: number;

  /** Each piece has its own serial number that is scanned at sale. */
  @IsOptional()
  @IsBoolean()
  trackSerial?: boolean;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
