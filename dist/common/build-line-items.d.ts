import { Types } from 'mongoose';
import { LineItemDto } from './dto/line-item.dto';
import { LineItem } from './schemas/line-item.schema';
import { InventoryService } from '../inventory/inventory.service';
export declare function buildLineItems(inventory: InventoryService, items: LineItemDto[], defaultPrice: 'salePrice' | 'costPrice'): Promise<{
    lines: LineItem[];
    subtotal: number;
    categories: (Types.ObjectId | undefined)[];
}>;
export declare function round2(n: number): number;
