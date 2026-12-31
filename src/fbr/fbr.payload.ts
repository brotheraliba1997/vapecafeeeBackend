import type { LineItem } from '../common/schemas/line-item.schema';

/**
 * FBR POS (IMS) invoice JSON. Field names are case-sensitive and match the
 * FBR fiscal component / cloud API specification.
 */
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

/** Header InvoiceType: 1 New, 2 Debit, 3 Credit. */
export const FBR_INVOICE_NEW = 1;
export const FBR_INVOICE_CREDIT = 3;

export interface PayloadInput {
  posId: number;
  usin: string;
  date: Date;
  items: (LineItem & { pctCode?: string; taxRate?: number })[];
  /** Bill-level discounts (bill offer + manual) to spread over the lines. */
  billLevelDiscount: number;
  paymentMode: number;
  buyer?: { ntn?: string; cnic?: string; name?: string; phone?: string };
  invoiceType: number;
  refUsin?: string | null;
  defaultPctCode: string;
  defaultTaxRate: number;
}

const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Builds the FBR invoice from a sale. Prices are TAX-INCLUSIVE, so each
 * line's final amount is split into SaleValue (excl. tax) + TaxCharged.
 * Bill-level discounts are spread over lines in proportion to their totals,
 * so the item amounts add up exactly to what the customer paid (before the
 * FBR service fee, which is not part of the goods).
 */
export function buildFbrInvoice(input: PayloadInput): FbrInvoice {
  const lineTotals = input.items.map((i) => i.lineTotal);
  const gross = lineTotals.reduce((s, v) => s + v, 0);
  const spread = spreadDiscount(lineTotals, input.billLevelDiscount, gross);
  const refUsin = input.refUsin ?? null;

  const items: FbrItem[] = input.items.map((item, idx) => {
    const rate = item.taxRate ?? input.defaultTaxRate;
    const finalAmount = r2(item.lineTotal - spread[idx]);
    const saleValue = r2(finalAmount / (1 + rate / 100));
    const tax = r2(finalAmount - saleValue);
    return {
      ItemCode: item.sku,
      ItemName: item.productName.slice(0, 150),
      Quantity: item.quantity,
      PCTCode: digitsOnly(item.pctCode || input.defaultPctCode),
      TaxRate: rate,
      SaleValue: saleValue,
      TotalAmount: r2(saleValue + tax),
      TaxCharged: tax,
      Discount: r2((item.discount ?? 0) + spread[idx]),
      FurtherTax: 0,
      InvoiceType: input.invoiceType,
      RefUSIN: refUsin,
    };
  });

  const sum = (k: keyof FbrItem) =>
    r2(items.reduce((s, i) => s + (i[k] as number), 0));
  const b = input.buyer ?? {};
  return {
    InvoiceNumber: '',
    POSID: input.posId,
    USIN: input.usin,
    DateTime: karachiDateTime(input.date),
    BuyerNTN: b.ntn || undefined,
    BuyerCNIC: b.cnic ? digitsOnly(b.cnic).slice(0, 13) : undefined,
    BuyerName: b.name?.slice(0, 150) || undefined,
    BuyerPhoneNumber: b.phone?.slice(0, 20) || undefined,
    TotalBillAmount: sum('TotalAmount'),
    TotalQuantity: sum('Quantity'),
    TotalSaleValue: sum('SaleValue'),
    TotalTaxCharged: sum('TaxCharged'),
    Discount: sum('Discount'),
    FurtherTax: 0,
    PaymentMode: input.paymentMode,
    RefUSIN: refUsin,
    InvoiceType: input.invoiceType,
    Items: items,
  };
}

/** Splits `discount` across amounts pro rata; the last line takes the rounding rest. */
function spreadDiscount(amounts: number[], discount: number, gross: number) {
  if (!discount || !gross) return amounts.map(() => 0);
  const parts = amounts.map((a) => r2((discount * a) / gross));
  const rest = r2(discount - parts.reduce((s, v) => s + v, 0));
  parts[parts.length - 1] = r2(parts[parts.length - 1] + rest);
  return parts;
}

function digitsOnly(s: string): string {
  return s.replace(/\D/g, '');
}

/** "yyyy-MM-dd HH:mm:ss" in Pakistan time, as FBR expects. */
export function karachiDateTime(d: Date): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Karachi',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '00';
  const hour = get('hour') === '24' ? '00' : get('hour');
  return `${get('year')}-${get('month')}-${get('day')} ${hour}:${get('minute')}:${get('second')}`;
}
