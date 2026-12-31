import { Model, Types } from 'mongoose';
import { Product, ProductDocument } from './schemas/product.schema';
import { Stock } from './schemas/stock.schema';
import { SerialUnit } from './schemas/serial.schema';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { CategoriesService } from '../categories/categories.service';
import { BranchesService } from '../branches/branches.service';
type Id = string | Types.ObjectId;
export interface StockChange {
    product: Id;
    quantity: number;
}
export interface ImportProductRow {
    sku: string;
    name: string;
    category?: Types.ObjectId;
    brand?: string;
    barcode?: string;
    costPrice: number;
    salePrice: number;
    reorderLevel?: number;
    openingStock?: number;
}
export interface ProductQuery {
    search?: string;
    category?: string;
    lowStock?: string;
    branch?: string;
}
export interface ProductWithStock {
    _id: Types.ObjectId;
    name: string;
    sku: string;
    reorderLevel: number;
    costPrice: number;
    salePrice: number;
    quantity: number;
    stock: {
        branch: {
            _id: Types.ObjectId;
            name: string;
        };
        quantity: number;
    }[];
    [key: string]: unknown;
}
export declare class InventoryService {
    private readonly productModel;
    private readonly stockModel;
    private readonly serialModel;
    private readonly categories;
    private readonly branches;
    constructor(productModel: Model<Product>, stockModel: Model<Stock>, serialModel: Model<SerialUnit>, categories: CategoriesService, branches: BranchesService);
    create(dto: CreateProductDto, branch?: string): Promise<ProductWithStock>;
    importProducts(rows: ImportProductRow[], branch?: string): Promise<{
        created: number;
        updated: number;
        stockAdded: number;
    }>;
    findByBarcodes(codes: string[]): Promise<Map<string, string>>;
    findBySkus(skus: string[]): Promise<Map<string, ProductDocument>>;
    findAll(query: ProductQuery): Promise<ProductWithStock[]>;
    findOne(id: string, branch?: string): Promise<ProductWithStock>;
    findByBarcode(code: string, branch?: string): Promise<ProductWithStock & {
        scannedSerial?: string;
    }>;
    lowStock(branch?: string): Promise<{
        branch: {
            _id: Types.ObjectId;
            name: string;
        };
        items: ProductWithStock[];
    }[]>;
    findManyOrFail(ids: string[]): Promise<Map<string, ProductDocument>>;
    update(id: string, dto: UpdateProductDto): Promise<ProductWithStock>;
    remove(id: string): Promise<void>;
    adjust(id: string, branch: string, change: number): Promise<ProductWithStock>;
    getQuantities(branch: Id, products: Id[]): Promise<Map<string, number>>;
    setQuantity(branch: Id, product: Id, quantity: number): Promise<number>;
    increaseStock(branch: Id, changes: StockChange[]): Promise<void>;
    decreaseStock(branch: Id, changes: StockChange[]): Promise<void>;
    private withStock;
}
export {};
