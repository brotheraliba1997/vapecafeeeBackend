import { LineItemDto } from '../../common/dto/line-item.dto';
export declare class CreatePurchaseDto {
    branch?: string;
    supplierName: string;
    supplierPhone?: string;
    items: LineItemDto[];
    discount?: number;
    date?: string;
    note?: string;
}
