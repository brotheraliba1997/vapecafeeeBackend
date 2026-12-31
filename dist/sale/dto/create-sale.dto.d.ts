import { LineItemDto } from '../../common/dto/line-item.dto';
export declare class SaleLineItemDto extends LineItemDto {
    serials?: string[];
}
export declare class CreateSaleDto {
    branch?: string;
    customerName?: string;
    customerPhone?: string;
    items: SaleLineItemDto[];
    discount?: number;
    applyOffers?: boolean;
    paymentMethod?: string;
    paymentReference?: string;
    amountTendered?: number;
    customer?: string;
    date?: string;
    note?: string;
}
