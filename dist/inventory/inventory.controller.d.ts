import { InventoryService } from './inventory.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { AdjustStockDto } from './dto/adjust-stock.dto';
import type { AuthUser } from '../auth/auth.types';
export declare class InventoryController {
    private readonly inventoryService;
    constructor(inventoryService: InventoryService);
    create(dto: CreateProductDto, user: AuthUser): Promise<import("./inventory.service").ProductWithStock>;
    findAll(user: AuthUser, search?: string, category?: string, lowStock?: string, branch?: string): Promise<import("./inventory.service").ProductWithStock[]>;
    lowStock(user: AuthUser, branch?: string): Promise<{
        branch: {
            _id: import("mongoose").Types.ObjectId;
            name: string;
        };
        items: import("./inventory.service").ProductWithStock[];
    }[]>;
    findByBarcode(code: string, user: AuthUser, branch?: string): Promise<import("./inventory.service").ProductWithStock & {
        scannedSerial?: string;
    }>;
    findOne(id: string, user: AuthUser, branch?: string): Promise<import("./inventory.service").ProductWithStock>;
    update(id: string, dto: UpdateProductDto): Promise<import("./inventory.service").ProductWithStock>;
    adjust(id: string, dto: AdjustStockDto, user: AuthUser): Promise<import("./inventory.service").ProductWithStock>;
    remove(id: string): Promise<void>;
}
