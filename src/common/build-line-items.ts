import { BadRequestException } from '@nestjs/common';
import { Types } from 'mongoose';
import { LineItemDto } from './dto/line-item.dto';
import { LineItem } from './schemas/line-item.schema';
import { InventoryService } from '../inventory/inventory.service';

/**
 * Turns request lines into stored line items, snapshotting product name/SKU
 * and defaulting the unit price from the product.
 */
export async function buildLineItems(
  inventory: InventoryService,
  items: LineItemDto[],
  defaultPrice: 'salePrice' | 'costPrice',
): Promise<{
  lines: LineItem[];
  subtotal: number;
  /** Category of each line's product, in the same order as `lines`. */
  categories: (Types.ObjectId | undefined)[];
}> {
  const ids = items.map((i) => i.product);
  if (new Set(ids).size !== ids.length) {
    throw new BadRequestException(
      'The same product appears more than once; combine it into one line',
    );
  }
  const products = await inventory.findManyOrFail(ids);

  const lines = items.map((item) => {
    const p = products.get(item.product)!;
    const unitPrice = item.unitPrice ?? p[defaultPrice];
    return {
      product: new Types.ObjectId(item.product),
      productName: p.name,
      sku: p.sku,
      quantity: item.quantity,
      unitPrice,
      costPrice: p.costPrice,
      pctCode: p.pctCode,
      taxRate: p.taxRate,
      discount: 0,
      lineTotal: round2(unitPrice * item.quantity),
    };
  });
  const subtotal = round2(lines.reduce((sum, l) => sum + l.lineTotal, 0));
  const categories = items.map((i) => products.get(i.product)!.category);
  return { lines, subtotal, categories };
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
