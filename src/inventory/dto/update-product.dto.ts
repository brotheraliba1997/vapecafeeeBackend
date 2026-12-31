import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreateProductDto } from './create-product.dto';

/** Stock is not editable here; use purchases, sales, transfers, counts or /adjust. */
export class UpdateProductDto extends PartialType(
  OmitType(CreateProductDto, ['openingStock', 'branch'] as const),
) {}
