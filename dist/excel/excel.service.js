"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExcelService = void 0;
const common_1 = require("@nestjs/common");
const workbook_1 = require("./workbook");
const inventory_service_1 = require("../inventory/inventory.service");
const categories_service_1 = require("../categories/categories.service");
const branches_service_1 = require("../branches/branches.service");
const stock_service_1 = require("../stock/stock.service");
const sale_service_1 = require("../sale/sale.service");
const payroll_service_1 = require("../payroll/payroll.service");
const finance_service_1 = require("../finance/finance.service");
const serials_service_1 = require("../inventory/serials.service");
const nameOf = (v) => v?.name ?? '';
const today = () => new Date().toISOString().slice(0, 10);
function codeText(errors, r, data, key, label, required = false) {
    const v = data[key];
    if (typeof v === 'number' &&
        (!Number.isInteger(v) || !Number.isSafeInteger(v))) {
        errors.add(r, `${label} was saved by Excel as a number and lost digits; format the column as Text and scan again`);
        return undefined;
    }
    return errors.text(r, data, key, label, required);
}
const PRODUCT_COLUMNS = [
    { header: 'SKU*', key: 'sku', width: 16 },
    { header: 'Name*', key: 'name', width: 34 },
    { header: 'Barcode', key: 'barcode', width: 20, format: workbook_1.TEXT },
    { header: 'Category', key: 'category', width: 18 },
    { header: 'Brand', key: 'brand', width: 16 },
    { header: 'Cost Price*', key: 'costPrice', width: 13, format: workbook_1.MONEY },
    { header: 'Sale Price*', key: 'salePrice', width: 13, format: workbook_1.MONEY },
    { header: 'Reorder Level', key: 'reorderLevel', width: 14 },
    { header: 'Opening Stock', key: 'openingStock', width: 15 },
];
const MACHINE_COLUMNS = [
    { header: 'SKU*', key: 'sku', width: 16 },
    { header: 'Name', key: 'name', width: 30 },
    { header: 'Barcode', key: 'barcode', width: 18, format: workbook_1.TEXT },
    { header: 'Category', key: 'category', width: 16 },
    { header: 'Brand', key: 'brand', width: 14 },
    { header: 'Cost Price', key: 'costPrice', width: 12, format: workbook_1.MONEY },
    { header: 'Sale Price', key: 'salePrice', width: 12, format: workbook_1.MONEY },
    { header: 'Serial Number*', key: 'serial', width: 24, format: workbook_1.TEXT },
    { header: 'Note', key: 'note', width: 24 },
];
let ExcelService = class ExcelService {
    inventory;
    categories;
    branches;
    stock;
    sales;
    payroll;
    finance;
    serials;
    constructor(inventory, categories, branches, stock, sales, payroll, finance, serials) {
        this.inventory = inventory;
        this.categories = categories;
        this.branches = branches;
        this.stock = stock;
        this.sales = sales;
        this.payroll = payroll;
        this.finance = finance;
        this.serials = serials;
    }
    async productTemplate(withProducts) {
        const wb = (0, workbook_1.newWorkbook)();
        const rows = withProducts
            ? (await this.inventory.findAll({})).map((p) => ({
                sku: p.sku,
                name: p.name,
                barcode: p.barcode ?? '',
                category: nameOf(p.category),
                brand: p.brand ?? '',
                costPrice: p.costPrice,
                salePrice: p.salePrice,
                reorderLevel: p.reorderLevel,
                openingStock: null,
            }))
            : [
                {
                    sku: 'XROS4-BLK',
                    name: 'Vaporesso XROS 4 Black',
                    barcode: '6943498612345',
                    category: 'Pod Devices',
                    brand: 'Vaporesso',
                    costPrice: 6500,
                    salePrice: 8500,
                    reorderLevel: 3,
                    openingStock: 10,
                },
            ];
        (0, workbook_1.addSheet)(wb, 'Products', PRODUCT_COLUMNS, rows);
        const cats = await this.categories.findAll();
        (0, workbook_1.addSheet)(wb, 'Categories (reference)', [{ header: 'Existing categories', key: 'name', width: 30 }], cats.map((c) => ({ name: c.name })));
        (0, workbook_1.addSheet)(wb, 'How to fill', [{ header: 'Instructions', key: 'text', width: 100 }], [
            'Columns with * are required. Do not rename the header row.',
            'One row per product. SKU must be unique.',
            'If the SKU already exists, that product is UPDATED (name, category, brand, prices, reorder level).',
            'If the SKU is new, the product is CREATED, and Opening Stock is added to the branch you choose when uploading.',
            'Opening Stock is ignored for existing products; use a stock count to correct their stock.',
            'Category is matched by name; a new name creates a new category.',
            'Barcode: click the cell and scan the box with the barcode scanner. Leave empty if the product has none. Each barcode can belong to one product only.',
            'Upload with ?dryRun=true first to check the file without saving anything.',
        ].map((text) => ({ text })));
        return (0, workbook_1.toFile)(wb, withProducts ? `products-${today()}.xlsx` : 'products-template.xlsx');
    }
    async importProducts(file, branch, dryRun) {
        const sheet = await (0, workbook_1.readSheet)(file);
        if (!sheet.length)
            throw new common_1.BadRequestException('The sheet has no rows');
        const errors = new workbook_1.RowErrors();
        const seen = new Map();
        const seenBarcode = new Map();
        const parsed = [];
        for (const { rowNumber: r, data } of sheet) {
            const sku = errors.text(r, data, 'sku', 'SKU', true);
            const name = errors.text(r, data, 'name', 'Name', true);
            const costPrice = errors.number(r, data, 'costprice', 'Cost Price', {
                required: true,
                min: 0,
            });
            const salePrice = errors.number(r, data, 'saleprice', 'Sale Price', {
                required: true,
                min: 0,
            });
            const reorderLevel = errors.number(r, data, 'reorderlevel', 'Reorder Level', {
                integer: true,
                min: 0,
            });
            const openingStock = errors.number(r, data, 'openingstock', 'Opening Stock', {
                integer: true,
                min: 0,
            });
            if (sku) {
                const key = sku.toUpperCase();
                if (seen.has(key)) {
                    errors.add(r, `SKU "${sku}" is repeated (also on row ${seen.get(key)})`);
                }
                seen.set(key, r);
            }
            const barcode = codeText(errors, r, data, 'barcode', 'Barcode');
            if (barcode) {
                if (seenBarcode.has(barcode)) {
                    errors.add(r, `Barcode "${barcode}" is repeated (also on row ${seenBarcode.get(barcode)})`);
                }
                seenBarcode.set(barcode, r);
            }
            if (sku && name && costPrice != null && salePrice != null) {
                parsed.push({
                    row: r,
                    sku,
                    name,
                    barcode,
                    categoryName: errors.text(r, data, 'category', 'Category'),
                    brand: errors.text(r, data, 'brand', 'Brand'),
                    costPrice,
                    salePrice,
                    reorderLevel,
                    openingStock,
                });
            }
        }
        const existing = await this.inventory.findBySkus(parsed.map((p) => p.sku));
        const usedBarcodes = await this.inventory.findByBarcodes([
            ...seenBarcode.keys(),
        ]);
        for (const p of parsed) {
            const owner = p.barcode && usedBarcodes.get(p.barcode);
            if (owner && owner !== p.sku.toUpperCase()) {
                errors.add(p.row, `Barcode "${p.barcode}" already belongs to product ${owner}`);
            }
        }
        const newWithStock = parsed.filter((p) => !existing.has(p.sku.toUpperCase()) && p.openingStock);
        if (newWithStock.length && !branch) {
            errors.add(newWithStock[0].row, 'Opening Stock is filled for new products; choose a branch (?branch=<id>)');
        }
        errors.throwIfAny();
        const summary = {
            rows: parsed.length,
            toCreate: parsed.filter((p) => !existing.has(p.sku.toUpperCase())).length,
            toUpdate: parsed.filter((p) => existing.has(p.sku.toUpperCase())).length,
        };
        if (dryRun)
            return { dryRun: true, ...summary };
        const categoryIds = new Map();
        for (const p of parsed) {
            const key = p.categoryName?.toLowerCase();
            if (key && !categoryIds.has(key)) {
                const c = await this.categories.findOrCreateByName(p.categoryName);
                categoryIds.set(key, c._id);
            }
        }
        const rows = parsed.map(({ row: _row, categoryName, ...p }) => {
            void _row;
            return {
                ...p,
                category: categoryName
                    ? categoryIds.get(categoryName.toLowerCase())
                    : undefined,
            };
        });
        const result = await this.inventory.importProducts(rows, branch);
        return { dryRun: false, ...summary, ...result };
    }
    async serialTemplate() {
        const wb = (0, workbook_1.newWorkbook)();
        const ws = (0, workbook_1.addSheet)(wb, 'Machines', MACHINE_COLUMNS, [
            {
                sku: 'XROS4-BLK',
                name: 'Vaporesso XROS 4 Black',
                barcode: '6943498612345',
                category: 'Pod Devices',
                brand: 'Vaporesso',
                costPrice: 6500,
                salePrice: 8500,
                serial: 'SN84720019',
            },
            { sku: 'XROS4-BLK', serial: 'SN84720020' },
            { sku: 'XROS4-BLK', serial: 'SN84720021' },
        ]);
        const serialCol = ws.getColumn('serial').number;
        const barcodeCol = ws.getColumn('barcode').number;
        for (let r = 5; r <= 2000; r++) {
            ws.getCell(r, serialCol).numFmt = workbook_1.TEXT;
            ws.getCell(r, barcodeCol).numFmt = workbook_1.TEXT;
        }
        const products = await this.inventory.findAll({});
        (0, workbook_1.addSheet)(wb, 'Products (reference)', [
            { header: 'SKU', key: 'sku', width: 18 },
            { header: 'Product', key: 'name', width: 34 },
            { header: 'Uses serials', key: 'trackSerial', width: 13 },
        ], products.map((p) => ({
            sku: p.sku,
            name: p.name,
            trackSerial: p.trackSerial ? 'Yes' : '',
        })));
        (0, workbook_1.addSheet)(wb, 'How to fill', [{ header: 'Instructions', key: 'text', width: 100 }], [
            'This sheet is for machines/devices where every piece has its own serial number. Flavours go in the Products sheet.',
            'One row per piece. Delete the example rows.',
            'NEW machine: fill Name, Cost Price and Sale Price on its first row; the next rows of the same SKU need only SKU + Serial Number.',
            'The new product is created, and its stock in the chosen branch = the number of serials scanned.',
            'EXISTING machine (SKU already in the system): fill only SKU + Serial Number. Stock is NOT added; enter the purchase for that.',
            'Serial Number: click the cell and scan the box; the scanner moves to the next row by itself.',
            'Keep the Serial Number and Barcode columns formatted as Text, or Excel spoils long numbers.',
            'Each serial number can be registered only once. These products ask for a serial at every sale.',
            'Upload with ?dryRun=true first to check the file without saving anything.',
        ].map((text) => ({ text })));
        return (0, workbook_1.toFile)(wb, 'machines-template.xlsx');
    }
    async importSerials(file, branch, userId, dryRun) {
        const sheet = await (0, workbook_1.readSheet)(file);
        if (!sheet.length)
            throw new common_1.BadRequestException('The sheet has no rows');
        const errors = new workbook_1.RowErrors();
        const rows = [];
        const details = new Map();
        const seen = new Map();
        for (const { rowNumber: r, data } of sheet) {
            const sku = errors.text(r, data, 'sku', 'SKU', true);
            const serial = codeText(errors, r, data, 'serialnumber', 'Serial Number', true)?.toUpperCase();
            if (serial) {
                if (seen.has(serial)) {
                    errors.add(r, `Serial "${serial}" is repeated (also on row ${seen.get(serial)})`);
                }
                seen.set(serial, r);
            }
            const name = errors.text(r, data, 'name', 'Name');
            if (sku && name && !details.has(sku.toUpperCase())) {
                const costPrice = errors.number(r, data, 'costprice', 'Cost Price', {
                    required: true,
                    min: 0,
                });
                const salePrice = errors.number(r, data, 'saleprice', 'Sale Price', {
                    required: true,
                    min: 0,
                });
                if (costPrice != null && salePrice != null) {
                    details.set(sku.toUpperCase(), {
                        row: r,
                        sku,
                        name,
                        barcode: codeText(errors, r, data, 'barcode', 'Barcode'),
                        categoryName: errors.text(r, data, 'category', 'Category'),
                        brand: errors.text(r, data, 'brand', 'Brand'),
                        costPrice,
                        salePrice,
                    });
                }
            }
            if (sku && serial) {
                rows.push({
                    row: r,
                    sku,
                    serial,
                    note: errors.text(r, data, 'note', 'Note'),
                });
            }
        }
        const existing = await this.inventory.findBySkus(rows.map((x) => x.sku));
        const known = await this.serials.findExisting([...seen.keys()]);
        const reported = new Set();
        for (const x of rows) {
            const key = x.sku.toUpperCase();
            if (!existing.has(key) && !details.has(key) && !reported.has(key)) {
                reported.add(key);
                errors.add(x.row, `"${x.sku}" is a new SKU; fill Name, Cost Price and Sale Price on its first row`);
            }
            if (known.has(x.serial)) {
                errors.add(x.row, `Serial "${x.serial}" is already registered`);
            }
        }
        const newProducts = [...details.values()].filter((d) => !existing.has(d.sku.toUpperCase()));
        const barcodes = newProducts
            .map((d) => d.barcode)
            .filter((b) => !!b);
        const usedBarcodes = await this.inventory.findByBarcodes(barcodes);
        const seenBarcode = new Map();
        for (const d of newProducts) {
            if (!d.barcode)
                continue;
            const owner = usedBarcodes.get(d.barcode);
            if (owner) {
                errors.add(d.row, `Barcode "${d.barcode}" already belongs to product ${owner}`);
            }
            else if (seenBarcode.has(d.barcode)) {
                errors.add(d.row, `Barcode "${d.barcode}" is repeated (also on row ${seenBarcode.get(d.barcode)})`);
            }
            seenBarcode.set(d.barcode, d.row);
        }
        errors.throwIfAny();
        const count = new Map();
        for (const x of rows) {
            const k = x.sku.toUpperCase();
            count.set(k, (count.get(k) ?? 0) + 1);
        }
        const summary = {
            serials: rows.length,
            newProducts: newProducts.map((d) => ({
                sku: d.sku.toUpperCase(),
                name: d.name,
                openingStock: count.get(d.sku.toUpperCase()) ?? 0,
            })),
            existingProducts: [...count]
                .filter(([k]) => existing.has(k))
                .map(([sku, serials]) => ({ sku, serials })),
        };
        if (dryRun)
            return { dryRun: true, ...summary };
        if (newProducts.length) {
            const toCreate = [];
            for (const { row: _row, categoryName, ...d } of newProducts) {
                void _row;
                const category = categoryName
                    ? (await this.categories.findOrCreateByName(categoryName))._id
                    : undefined;
                toCreate.push({
                    ...d,
                    category,
                    openingStock: count.get(d.sku.toUpperCase()) ?? 0,
                });
            }
            await this.inventory.importProducts(toCreate, branch);
        }
        const products = await this.inventory.findBySkus(rows.map((x) => x.sku));
        await this.serials.register(rows.map((x) => ({
            product: products.get(x.sku.toUpperCase())._id,
            serial: x.serial,
            note: x.note,
        })), branch, userId);
        return { dryRun: false, ...summary };
    }
    async stockCountSheet(branch) {
        const b = await this.branches.findOne(branch);
        const products = await this.inventory.findAll({ branch });
        const wb = (0, workbook_1.newWorkbook)();
        const ws = (0, workbook_1.addSheet)(wb, 'Stock Count', [
            { header: 'SKU', key: 'sku', width: 16 },
            { header: 'Product', key: 'name', width: 34 },
            { header: 'Category', key: 'category', width: 18 },
            { header: 'System Qty', key: 'systemQty', width: 12 },
            { header: 'Counted Qty', key: 'countedQty', width: 13 },
        ], products
            .filter((p) => p.isActive !== false)
            .map((p) => ({
            sku: p.sku,
            name: p.name,
            category: nameOf(p.category),
            systemQty: p.quantity,
            countedQty: null,
        })));
        ws.getColumn('countedQty').eachCell((cell, row) => {
            if (row > 1) {
                cell.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FFFFF2CC' },
                };
            }
        });
        const safe = b.code.replace(/[^A-Z0-9-]/gi, '');
        return (0, workbook_1.toFile)(wb, `stock-count-${safe}-${today()}.xlsx`);
    }
    async importStockCount(file, branch, userId, note) {
        const sheet = await (0, workbook_1.readSheet)(file);
        const errors = new workbook_1.RowErrors();
        const counted = [];
        for (const { rowNumber: r, data } of sheet) {
            const qty = errors.number(r, data, 'countedqty', 'Counted Qty', {
                integer: true,
                min: 0,
            });
            if (qty == null)
                continue;
            const sku = errors.text(r, data, 'sku', 'SKU', true);
            if (sku)
                counted.push({ row: r, sku, countedQty: qty });
        }
        if (!counted.length && !errors.list.length) {
            throw new common_1.BadRequestException('No "Counted Qty" values were filled in');
        }
        const products = await this.inventory.findBySkus(counted.map((c) => c.sku));
        for (const c of counted) {
            if (!products.has(c.sku.toUpperCase())) {
                errors.add(c.row, `Unknown SKU "${c.sku}"`);
            }
        }
        errors.throwIfAny();
        return this.stock.createCount({
            items: counted.map((c) => ({
                product: products.get(c.sku.toUpperCase()).id,
                countedQty: c.countedQty,
            })),
            note: note ?? 'Imported from Excel',
        }, branch, userId);
    }
    async exportStock(branch) {
        const products = await this.inventory.findAll({ branch });
        const branchNames = branch
            ? []
            : (await this.branches.findActive()).map((b) => b.name);
        const rows = products.map((p) => {
            const row = {
                sku: p.sku,
                name: p.name,
                category: nameOf(p.category),
                brand: p.brand ?? '',
                costPrice: p.costPrice,
                salePrice: p.salePrice,
                reorderLevel: p.reorderLevel,
                quantity: p.quantity,
                stockValue: (0, workbook_1.round2)(p.quantity * p.costPrice),
                low: p.quantity <= p.reorderLevel ? 'LOW' : '',
            };
            for (const s of p.stock)
                row[`b_${s.branch.name}`] = s.quantity;
            return row;
        });
        const wb = (0, workbook_1.newWorkbook)();
        const ws = (0, workbook_1.addSheet)(wb, 'Stock', [
            { header: 'SKU', key: 'sku', width: 16 },
            { header: 'Product', key: 'name', width: 34 },
            { header: 'Category', key: 'category', width: 18 },
            { header: 'Brand', key: 'brand', width: 14 },
            { header: 'Cost Price', key: 'costPrice', format: workbook_1.MONEY },
            { header: 'Sale Price', key: 'salePrice', format: workbook_1.MONEY },
            { header: 'Reorder Level', key: 'reorderLevel' },
            { header: branch ? 'Qty' : 'Total Qty', key: 'quantity' },
            {
                header: 'Stock Value (cost)',
                key: 'stockValue',
                width: 18,
                format: workbook_1.MONEY,
            },
            { header: 'Low?', key: 'low', width: 8 },
            ...branchNames.map((n) => ({ header: n, key: `b_${n}`, width: 14 })),
        ], rows);
        (0, workbook_1.addTotals)(ws, 'sku', ['quantity', 'stockValue'], rows);
        return (0, workbook_1.toFile)(wb, `stock-${today()}.xlsx`);
    }
    async exportSales(query) {
        const sales = await this.sales.findAll(query);
        const saleRows = sales.map((s) => ({
            saleNo: s.saleNo,
            date: s.date,
            branch: nameOf(s.branch),
            customer: s.customerName,
            payment: s.paymentMethodName ?? 'Cash',
            fbrInvoice: s.fbr?.invoiceNumber ?? '',
            items: s.items.reduce((n, i) => n + i.quantity, 0),
            subtotal: s.subtotal,
            offers: (0, workbook_1.round2)((s.itemDiscount ?? 0) + (s.billDiscount ?? 0)),
            discount: s.discount,
            total: s.total,
            createdBy: nameOf(s.createdBy),
        }));
        const itemRows = sales.flatMap((s) => s.items.map((i) => ({
            saleNo: s.saleNo,
            date: s.date,
            branch: nameOf(s.branch),
            sku: i.sku,
            product: i.productName,
            quantity: i.quantity,
            unitPrice: i.unitPrice,
            discount: i.discount,
            lineTotal: i.lineTotal,
            offer: i.offerName ?? '',
        })));
        const wb = (0, workbook_1.newWorkbook)();
        const ws = (0, workbook_1.addSheet)(wb, 'Sales', [
            { header: 'Sale No', key: 'saleNo', width: 14 },
            { header: 'Date', key: 'date', width: 13, format: workbook_1.DATE },
            { header: 'Branch', key: 'branch', width: 16 },
            { header: 'Customer', key: 'customer', width: 18 },
            { header: 'Payment', key: 'payment', width: 14 },
            { header: 'FBR Invoice #', key: 'fbrInvoice', width: 22 },
            { header: 'Units', key: 'items', width: 8 },
            { header: 'Subtotal', key: 'subtotal', format: workbook_1.MONEY },
            { header: 'Offers', key: 'offers', format: workbook_1.MONEY },
            { header: 'Discount', key: 'discount', format: workbook_1.MONEY },
            { header: 'Total', key: 'total', format: workbook_1.MONEY },
            { header: 'Sold By', key: 'createdBy', width: 16 },
        ], saleRows);
        (0, workbook_1.addTotals)(ws, 'saleNo', ['items', 'subtotal', 'offers', 'discount', 'total'], saleRows);
        const wsItems = (0, workbook_1.addSheet)(wb, 'Items', [
            { header: 'Sale No', key: 'saleNo', width: 14 },
            { header: 'Date', key: 'date', width: 13, format: workbook_1.DATE },
            { header: 'Branch', key: 'branch', width: 16 },
            { header: 'SKU', key: 'sku', width: 16 },
            { header: 'Product', key: 'product', width: 32 },
            { header: 'Qty', key: 'quantity', width: 8 },
            { header: 'Unit Price', key: 'unitPrice', format: workbook_1.MONEY },
            { header: 'Discount', key: 'discount', format: workbook_1.MONEY },
            { header: 'Line Total', key: 'lineTotal', format: workbook_1.MONEY },
            { header: 'Offer', key: 'offer', width: 22 },
        ], itemRows);
        (0, workbook_1.addTotals)(wsItems, 'saleNo', ['quantity', 'discount', 'lineTotal'], itemRows);
        return (0, workbook_1.toFile)(wb, `sales-${query.from ?? 'all'}-to-${query.to ?? today()}.xlsx`);
    }
    async exportPayroll(month, branch) {
        const slips = await this.payroll.findAll({ month, branch });
        const rows = slips.map((p) => {
            const byType = (t) => (0, workbook_1.round2)(p.loanDeductions
                .filter((d) => d.type === t)
                .reduce((s, d) => s + d.amount, 0));
            const emp = p.employee;
            return {
                employee: emp?.name ?? '',
                designation: emp?.designation ?? '',
                branch: nameOf(p.branch),
                basic: p.basicSalary,
                allowance: p.allowance,
                bonus: p.bonus,
                gross: p.grossSalary,
                leaveDays: p.unpaidLeaveDays,
                leaveDeduction: p.leaveDeduction,
                absentDays: p.absentDays ?? 0,
                halfDays: p.halfDays ?? 0,
                lateCount: p.lateCount ?? 0,
                attendanceDeduction: p.attendanceDeduction ?? 0,
                notEmployedDeduction: p.notEmployedDeduction ?? 0,
                otherDeduction: p.otherDeduction,
                loan: byType('loan'),
                advance: byType('advance'),
                net: p.netSalary,
                status: p.status,
            };
        });
        const wb = (0, workbook_1.newWorkbook)();
        const ws = (0, workbook_1.addSheet)(wb, `Salary ${month}`, [
            { header: 'Employee', key: 'employee', width: 22 },
            { header: 'Designation', key: 'designation', width: 16 },
            { header: 'Branch', key: 'branch', width: 16 },
            { header: 'Basic', key: 'basic', format: workbook_1.MONEY },
            { header: 'Allowance', key: 'allowance', format: workbook_1.MONEY },
            { header: 'Bonus', key: 'bonus', format: workbook_1.MONEY },
            { header: 'Gross', key: 'gross', format: workbook_1.MONEY },
            { header: 'Unpaid Leave Days', key: 'leaveDays', width: 17 },
            {
                header: 'Leave Deduction',
                key: 'leaveDeduction',
                width: 16,
                format: workbook_1.MONEY,
            },
            { header: 'Absent', key: 'absentDays', width: 8 },
            { header: 'Half Days', key: 'halfDays', width: 9 },
            { header: 'Lates', key: 'lateCount', width: 7 },
            {
                header: 'Attendance Deduction',
                key: 'attendanceDeduction',
                width: 20,
                format: workbook_1.MONEY,
            },
            {
                header: 'After Leaving',
                key: 'notEmployedDeduction',
                width: 14,
                format: workbook_1.MONEY,
            },
            {
                header: 'Other Deduction',
                key: 'otherDeduction',
                width: 16,
                format: workbook_1.MONEY,
            },
            { header: 'Loan Installment', key: 'loan', width: 16, format: workbook_1.MONEY },
            { header: 'Advance', key: 'advance', format: workbook_1.MONEY },
            { header: 'Net Salary', key: 'net', width: 14, format: workbook_1.MONEY },
            { header: 'Status', key: 'status', width: 9 },
        ], rows);
        (0, workbook_1.addTotals)(ws, 'employee', [
            'basic',
            'allowance',
            'bonus',
            'gross',
            'leaveDays',
            'leaveDeduction',
            'absentDays',
            'attendanceDeduction',
            'notEmployedDeduction',
            'otherDeduction',
            'loan',
            'advance',
            'net',
        ], rows);
        return (0, workbook_1.toFile)(wb, `salary-${month}.xlsx`);
    }
    async exportProfitLoss(query) {
        const pl = await this.finance.profitAndLoss(query);
        const branchName = query.branch
            ? (await this.branches.findOne(query.branch)).name
            : 'All branches';
        const line = (label, amount, bold = false) => ({
            label,
            amount,
            bold,
        });
        const lines = [
            line(`Profit & Loss: ${branchName}`, '', true),
            line(`Period: ${query.from ?? 'start'} to ${query.to ?? today()}`, ''),
            line('', null),
            line(`Sales revenue (${pl.sales.count} sales)`, pl.sales.revenue),
            line('Less: cost of goods sold', -pl.sales.costOfGoodsSold),
            line('Gross profit', pl.grossProfit, true),
            line('', null),
            line('Other income', null, true),
            ...pl.otherIncome.byCategory.map((c) => line(`   ${c.category}`, c.total)),
            line('Total other income', pl.otherIncome.total, true),
            line('', null),
            line('Expenses', null, true),
            ...pl.expenses.byCategory.map((c) => line(`   ${c.category}`, -c.total)),
            line('Salaries', -pl.salaries),
            line('Total expenses', -(0, workbook_1.round2)(pl.expenses.total + pl.salaries), true),
            line('', null),
            line('NET PROFIT', pl.netProfit, true),
        ];
        const wb = (0, workbook_1.newWorkbook)();
        const ws = wb.addWorksheet('Profit & Loss');
        ws.columns = [
            { key: 'label', width: 42 },
            { key: 'amount', width: 18, style: { numFmt: workbook_1.MONEY } },
        ];
        for (const l of lines) {
            const row = ws.addRow({ label: l.label, amount: l.amount });
            if (l.bold)
                row.font = { bold: true };
        }
        ws.getRow(1).font = { bold: true, size: 14 };
        return (0, workbook_1.toFile)(wb, `profit-loss-${query.from ?? 'all'}-to-${query.to ?? today()}.xlsx`);
    }
};
exports.ExcelService = ExcelService;
exports.ExcelService = ExcelService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [inventory_service_1.InventoryService,
        categories_service_1.CategoriesService,
        branches_service_1.BranchesService,
        stock_service_1.StockService,
        sale_service_1.SaleService,
        payroll_service_1.PayrollService,
        finance_service_1.FinanceService,
        serials_service_1.SerialsService])
], ExcelService);
//# sourceMappingURL=excel.service.js.map