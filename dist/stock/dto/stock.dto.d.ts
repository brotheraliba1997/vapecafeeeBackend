export declare class TransferItemDto {
    product: string;
    quantity: number;
}
export declare class CreateTransferDto {
    fromBranch?: string;
    toBranch: string;
    items: TransferItemDto[];
    date?: string;
    note?: string;
}
export declare class CountItemDto {
    product: string;
    countedQty: number;
}
export declare class CreateStockCountDto {
    branch?: string;
    items: CountItemDto[];
    date?: string;
    note?: string;
}
