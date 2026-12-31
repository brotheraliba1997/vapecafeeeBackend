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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var FbrService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.FbrService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const sale_schema_1 = require("../sale/schemas/sale.schema");
const branches_service_1 = require("../branches/branches.service");
const fbr_payload_1 = require("./fbr.payload");
const ENDPOINTS = {
    sandbox: 'https://esp.fbr.gov.pk:8244/FBR/v1/api/Live/PostData',
    production: 'https://gw.fbr.gov.pk/imsp/v1/api/Live/PostData',
    local: 'http://localhost:8524/api/IMSFiscal/GetInvoiceNumberByModel',
};
const RETRY_EVERY_MS = 5 * 60 * 1000;
const MAX_ATTEMPTS = 100;
let FbrService = FbrService_1 = class FbrService {
    saleModel;
    branches;
    config;
    logger = new common_1.Logger(FbrService_1.name);
    timer;
    retrying = false;
    constructor(saleModel, branches, config) {
        this.saleModel = saleModel;
        this.branches = branches;
        this.config = config;
    }
    onApplicationBootstrap() {
        this.timer = setInterval(() => void this.retryAllSafely(), RETRY_EVERY_MS);
    }
    onModuleDestroy() {
        if (this.timer)
            clearInterval(this.timer);
    }
    get serviceFee() {
        return Number(this.config.get('FBR_SERVICE_FEE', '1')) || 0;
    }
    get defaultTaxRate() {
        return Number(this.config.get('FBR_DEFAULT_TAX_RATE', '18'));
    }
    get defaultPctCode() {
        return this.config.get('FBR_DEFAULT_PCT_CODE', '00000000');
    }
    async prepare(branch, sale) {
        const cfg = await this.branches.getFbrConfig(branch);
        if (!cfg.enabled || !cfg.posId) {
            return { status: sale_schema_1.FbrStatus.NotRequired, attempts: 0 };
        }
        const payload = (0, fbr_payload_1.buildFbrInvoice)({
            posId: cfg.posId,
            usin: sale.saleNo,
            date: sale.date,
            items: sale.items,
            billLevelDiscount: sale.billLevelDiscount,
            paymentMode: sale.paymentMode,
            buyer: sale.buyer,
            invoiceType: fbr_payload_1.FBR_INVOICE_NEW,
            defaultPctCode: this.defaultPctCode,
            defaultTaxRate: this.defaultTaxRate,
        });
        return {
            status: sale_schema_1.FbrStatus.Pending,
            posId: cfg.posId,
            usin: sale.saleNo,
            attempts: 0,
            payload: payload,
        };
    }
    async report(saleId, which = 'fbr') {
        const sale = await this.saleModel.findById(saleId).exec();
        if (!sale)
            throw new common_1.NotFoundException(`Sale ${String(saleId)} not found`);
        const info = sale[which];
        if (!info || info.status === sale_schema_1.FbrStatus.Success)
            return sale;
        if (info.status === sale_schema_1.FbrStatus.NotRequired || !info.payload)
            return sale;
        const cfg = await this.branches.getFbrConfig(sale.branch);
        const result = await this.post(info.payload, cfg.token ?? this.config.get('FBR_TOKEN'));
        info.attempts = (info.attempts ?? 0) + 1;
        info.lastAttemptAt = new Date();
        info.code = result.code;
        info.response = result.response;
        if (result.ok) {
            info.status = sale_schema_1.FbrStatus.Success;
            info.invoiceNumber = result.invoiceNumber;
            info.reportedAt = new Date();
        }
        else {
            info.status = sale_schema_1.FbrStatus.Failed;
            this.logger.warn(`FBR ${which === 'fbr' ? 'invoice' : 'credit note'} for ${sale.saleNo} failed: ${result.code ?? ''} ${result.response ?? ''}`);
        }
        sale.markModified(which);
        await sale.save();
        return sale;
    }
    creditNoteFor(sale) {
        if (sale.fbr?.status !== sale_schema_1.FbrStatus.Success || !sale.fbr.payload) {
            return undefined;
        }
        const original = sale.fbr.payload;
        const usin = `${sale.saleNo}-CR`;
        const payload = {
            ...original,
            InvoiceNumber: '',
            USIN: usin,
            DateTime: original.DateTime,
            InvoiceType: fbr_payload_1.FBR_INVOICE_CREDIT,
            RefUSIN: sale.saleNo,
            Items: original.Items.map((i) => ({
                ...i,
                InvoiceType: fbr_payload_1.FBR_INVOICE_CREDIT,
                RefUSIN: sale.saleNo,
            })),
        };
        return {
            status: sale_schema_1.FbrStatus.Pending,
            posId: original.POSID,
            usin,
            attempts: 0,
            payload: payload,
        };
    }
    async retryAll() {
        const open = [sale_schema_1.FbrStatus.Pending, sale_schema_1.FbrStatus.Failed];
        const sales = await this.saleModel
            .find({
            $or: [
                {
                    'fbr.status': { $in: open },
                    'fbr.attempts': { $lt: MAX_ATTEMPTS },
                },
                {
                    'fbrCredit.status': { $in: open },
                    'fbrCredit.attempts': { $lt: MAX_ATTEMPTS },
                },
            ],
        })
            .select('_id fbr.status fbrCredit.status')
            .limit(200)
            .exec();
        let tried = 0;
        let succeeded = 0;
        for (const s of sales) {
            for (const which of ['fbr', 'fbrCredit']) {
                if (!open.includes(s[which]?.status))
                    continue;
                tried++;
                const after = await this.report(s._id, which);
                if (after[which]?.status === sale_schema_1.FbrStatus.Success)
                    succeeded++;
            }
        }
        return { tried, succeeded };
    }
    async status(branch) {
        const match = branch ? { branch: new mongoose_2.Types.ObjectId(branch) } : {};
        const rows = await this.saleModel
            .aggregate([
            { $match: match },
            { $group: { _id: '$fbr.status', count: { $sum: 1 } } },
        ])
            .exec();
        const credit = await this.saleModel
            .aggregate([
            { $match: { ...match, fbrCredit: { $exists: true } } },
            { $group: { _id: '$fbrCredit.status', count: { $sum: 1 } } },
        ])
            .exec();
        const failed = await this.saleModel
            .find({
            ...match,
            'fbr.status': { $in: [sale_schema_1.FbrStatus.Failed, sale_schema_1.FbrStatus.Pending] },
        })
            .select('saleNo date total fbr.status fbr.code fbr.response fbr.attempts fbr.lastAttemptAt')
            .sort({ date: -1 })
            .limit(50)
            .exec();
        return {
            mode: this.mode,
            invoices: Object.fromEntries(rows.map((r) => [r._id ?? 'not_required', r.count])),
            creditNotes: Object.fromEntries(credit.map((r) => [r._id, r.count])),
            needsAttention: failed,
        };
    }
    get mode() {
        return this.config.get('FBR_MODE', 'sandbox');
    }
    get url() {
        const custom = this.config.get('FBR_API_URL');
        if (custom)
            return custom;
        const url = ENDPOINTS[this.mode];
        if (!url) {
            throw new common_1.BadRequestException(`FBR_MODE must be sandbox, production or local (got "${this.mode}")`);
        }
        return url;
    }
    async post(invoice, token) {
        const headers = {
            'Content-Type': 'application/json',
        };
        if (this.mode !== 'local') {
            if (!token) {
                return {
                    ok: false,
                    code: 'NO_TOKEN',
                    response: 'No FBR token set for this branch or in FBR_TOKEN',
                };
            }
            headers.Authorization = `Bearer ${token}`;
        }
        try {
            const res = await fetch(this.url, {
                method: 'POST',
                headers,
                body: JSON.stringify(invoice),
                signal: AbortSignal.timeout(20000),
            });
            const text = await res.text();
            let body = {};
            try {
                body = JSON.parse(text);
            }
            catch {
                return {
                    ok: false,
                    code: `HTTP_${res.status}`,
                    response: text.slice(0, 500),
                };
            }
            const rawCode = body.Code;
            const code = typeof rawCode === 'string' || typeof rawCode === 'number'
                ? String(rawCode)
                : `HTTP_${res.status}`;
            const number = (body.InvoiceNumber ?? body.FBRInvoiceNumber);
            const errors = body.Errors ? ` ${JSON.stringify(body.Errors)}` : '';
            const response = `${body.Response ?? body.description ?? ''}${errors}`.trim();
            const ok = res.ok && code === '100' && !!number && number !== 'Not Available';
            return { ok, code, response, invoiceNumber: ok ? number : undefined };
        }
        catch (err) {
            const e = err;
            return {
                ok: false,
                code: e.name === 'TimeoutError' ? 'TIMEOUT' : 'NETWORK',
                response: e.message,
            };
        }
    }
    async retryAllSafely() {
        if (this.retrying)
            return;
        this.retrying = true;
        try {
            const r = await this.retryAll();
            if (r.tried) {
                this.logger.log(`FBR retry: ${r.succeeded}/${r.tried} sent`);
            }
        }
        catch (err) {
            this.logger.error('FBR retry run failed', err);
        }
        finally {
            this.retrying = false;
        }
    }
};
exports.FbrService = FbrService;
exports.FbrService = FbrService = FbrService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(sale_schema_1.Sale.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        branches_service_1.BranchesService,
        config_1.ConfigService])
], FbrService);
//# sourceMappingURL=fbr.service.js.map