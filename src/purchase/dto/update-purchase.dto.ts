import { OmitType, PartialType } from '@nestjs/mapped-types';
import { CreatePurchaseDto } from './create-purchase.dto';

/**
 * Items and discount can't be edited, since stock was already added.
 * To change them, delete the purchase and create a new one.
 */
export class UpdatePurchaseDto extends PartialType(
  OmitType(CreatePurchaseDto, ['items', 'discount', 'branch'] as const),
) {}
