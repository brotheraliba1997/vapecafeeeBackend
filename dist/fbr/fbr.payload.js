"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FBR_INVOICE_CREDIT = exports.FBR_INVOICE_NEW = void 0;
exports.buildFbrInvoice = buildFbrInvoice;
exports.karachiDateTime = karachiDateTime;
exports.FBR_INVOICE_NEW = 1;
exports.FBR_INVOICE_CREDIT = 3;
const r2 = (n) => Math.round(n * 100) / 100;
function buildFbrInvoice(input) {
    const lineTotals = input.items.map((i) => i.lineTotal);
    const gross = lineTotals.reduce((s, v) => s + v, 0);
    const spread = spreadDiscount(lineTotals, input.billLevelDiscount, gross);
    const refUsin = input.refUsin ?? null;
    const items = input.items.map((item, idx) => {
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
    const sum = (k) => r2(items.reduce((s, i) => s + i[k], 0));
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
function spreadDiscount(amounts, discount, gross) {
    if (!discount || !gross)
        return amounts.map(() => 0);
    const parts = amounts.map((a) => r2((discount * a) / gross));
    const rest = r2(discount - parts.reduce((s, v) => s + v, 0));
    parts[parts.length - 1] = r2(parts[parts.length - 1] + rest);
    return parts;
}
function digitsOnly(s) {
    return s.replace(/\D/g, '');
}
function karachiDateTime(d) {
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
    const get = (t) => parts.find((p) => p.type === t)?.value ?? '00';
    const hour = get('hour') === '24' ? '00' : get('hour');
    return `${get('year')}-${get('month')}-${get('day')} ${hour}:${get('minute')}:${get('second')}`;
}
//# sourceMappingURL=fbr.payload.js.map