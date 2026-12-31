export declare class CreateProductDto {
    name: string;
    sku: string;
    barcode?: string | null;
    category?: string;
    brand?: string;
    pctCode?: string;
    taxRate?: number;
    costPrice: number;
    salePrice: number;
    openingStock?: number;
    branch?: string;
    reorderLevel?: number;
    trackSerial?: boolean;
    isActive?: boolean;
}
