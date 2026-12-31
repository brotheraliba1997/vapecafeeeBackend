import type { LineItem } from '../common/schemas/line-item.schema';
export interface FbrInvoice {
    InvoiceNumber: string;
    POSID: number;
    USIN: string;
    DateTime: string;
    BuyerNTN?: string;
    BuyerCNIC?: string;
    BuyerName?: string;
    BuyerPhoneNumber?: string;
    TotalBillAmount: number;
    TotalQuantity: number;
    TotalSaleValue: number;
    TotalTaxCharged: number;
    Discount: number;
    FurtherTax: number;
    PaymentMode: number;
    RefUSIN: string | null;
    InvoiceType: number;
    Items: FbrItem[];
}
export interface FbrItem {
    ItemCode: string;
    ItemName: string;
    Quantity: number;
    PCTCode: string;
    TaxRate: number;
    SaleValue: number;
    TotalAmount: number;
    TaxCharged: number;
    Discount: number;
    FurtherTax: number;
    InvoiceType: number;
    RefUSIN: string | null;
}
export declare const FBR_INVOICE_NEW = 1;
export declare const FBR_INVOICE_CREDIT = 3;
export interface PayloadInput {
    posId: number;
    usin: string;
    date: Date;
    items: (LineItem & {
        pctCode?: string;
        taxRate?: number;
    })[];
    billLevelDiscount: number;
    paymentMode: number;
    buyer?: {
        ntn?: string;
        cnic?: string;
        name?: string;
        phone?: string;
    };
    invoiceType: number;
    refUsin?: string | null;
    defaultPctCode: string;
    defaultTaxRate: number;
}
export declare function buildFbrInvoice(input: PayloadInput): FbrInvoice;
export declare function karachiDateTime(d: Date): string;
