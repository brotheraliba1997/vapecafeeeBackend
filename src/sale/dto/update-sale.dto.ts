import { PickType, PartialType } from '@nestjs/mapped-types';
import { CreateSaleDto } from './create-sale.dto';

/**
 * Only descriptive fields can change. Items, amounts, payment, customer and
 * date are fixed (stock, udhaar and FBR depend on them): void the sale and
 * make a new one instead.
 */
export class UpdateSaleDto extends PartialType(
  PickType(CreateSaleDto, ['note', 'customerPhone'] as const),
) {}
