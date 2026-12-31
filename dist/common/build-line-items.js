"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildLineItems = buildLineItems;
exports.round2 = round2;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("mongoose");
async function buildLineItems(inventory, items, defaultPrice) {
    const ids = items.map((i) => i.product);
    if (new Set(ids).size !== ids.length) {
        throw new common_1.BadRequestException('The same product appears more than once; combine it into one line');
    }
    const products = await inventory.findManyOrFail(ids);
    const lines = items.map((item) => {
        const p = products.get(item.product);
        const unitPrice = item.unitPrice ?? p[defaultPrice];
        return {
            product: new mongoose_1.Types.ObjectId(item.product),
            productName: p.name,
            sku: p.sku,
            quantity: item.quantity,
            unitPrice,
            costPrice: p.costPrice,
            pctCode: p.pctCode,
            taxRate: p.taxRate,
            discount: 0,
            lineTotal: round2(unitPrice * item.quantity),
        };
    });
    const subtotal = round2(lines.reduce((sum, l) => sum + l.lineTotal, 0));
    const categories = items.map((i) => products.get(i.product).category);
    return { lines, subtotal, categories };
}
function round2(n) {
    return Math.round(n * 100) / 100;
}
//# sourceMappingURL=build-line-items.js.map