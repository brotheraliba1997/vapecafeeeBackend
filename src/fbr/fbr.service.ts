import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  OnApplicationBootstrap,
  OnModuleDestroy,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  FbrInfo,
  FbrStatus,
  Sale,
  SaleDocument,
} from '../sale/schemas/sale.schema';
import { BranchesService } from '../branches/branches.service';
import {
  buildFbrInvoice,
  FBR_INVOICE_CREDIT,
  FBR_INVOICE_NEW,
  FbrInvoice,
} from './fbr.payload';

const ENDPOINTS: Record<string, string> = {
  sandbox: 'https://esp.fbr.gov.pk:8244/FBR/v1/api/Live/PostData',
  production: 'https://gw.fbr.gov.pk/imsp/v1/api/Live/PostData',
  /** FBR's Windows "Fiscal Component" installed on the POS machine. */
  local: 'http://localhost:8524/api/IMSFiscal/GetInvoiceNumberByModel',
};
const RETRY_EVERY_MS = 5 * 60 * 1000;
const MAX_ATTEMPTS = 100;

export interface FbrResult {
  ok: boolean;
  invoiceNumber?: string;
  code?: string;
  response?: string;
}

@Injectable()
export class FbrService implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly logger = new Logger(FbrService.name);
  private timer?: NodeJS.Timeout;
  private retrying = false;

  constructor(
    @InjectModel(Sale.name) private readonly saleModel: Model<Sale>,
    private readonly branches: BranchesService,
    private readonly config: ConfigService,
  ) {}

  onApplicationBootstrap() {
    this.timer = setInterval(() => void this.retryAllSafely(), RETRY_EVERY_MS);
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  /** Rs per invoice added to FBR-reported bills (FBR_SERVICE_FEE, default 1). */
  get serviceFee(): number {
    return Number(this.config.get('FBR_SERVICE_FEE', '1')) || 0;
  }

  get defaultTaxRate(): number {
    return Number(this.config.get('FBR_DEFAULT_TAX_RATE', '18'));
  }

  private get defaultPctCode(): string {
    return this.config.get<string>('FBR_DEFAULT_PCT_CODE', '00000000');
  }

  /**
   * Prepares FBR info for a new sale in a branch: if FBR is on, builds the
   * invoice JSON now (so retries send exactly the same thing).
   */
  async prepare(
    branch: string | Types.ObjectId,
    sale: {
      saleNo: string;
      date: Date;
      items: Sale['items'];
      billLevelDiscount: number;
      paymentMode: number;
      buyer?: { ntn?: string; cnic?: string; name?: string; phone?: string };
    },
  ): Promise<FbrInfo> {
    const cfg = await this.branches.getFbrConfig(branch);
    if (!cfg.enabled || !cfg.posId) {
      return { status: FbrStatus.NotRequired, attempts: 0 };
    }
    const payload = buildFbrInvoice({
      posId: cfg.posId,
      usin: sale.saleNo,
      date: sale.date,
      items: sale.items,
      billLevelDiscount: sale.billLevelDiscount,
      paymentMode: sale.paymentMode,
      buyer: sale.buyer,
      invoiceType: FBR_INVOICE_NEW,
      defaultPctCode: this.defaultPctCode,
      defaultTaxRate: this.defaultTaxRate,
    });
    return {
      status: FbrStatus.Pending,
      posId: cfg.posId,
      usin: sale.saleNo,
      attempts: 0,
      payload: payload as unknown as Record<string, unknown>,
    };
  }

  /** Sends a sale (or its credit note) to FBR and records the outcome. */
  async report(
    saleId: string | Types.ObjectId,
    which: 'fbr' | 'fbrCredit' = 'fbr',
  ): Promise<SaleDocument> {
    const sale = await this.saleModel.findById(saleId).exec();
    if (!sale) throw new NotFoundException(`Sale ${String(saleId)} not found`);
    const info = sale[which];
    if (!info || info.status === FbrStatus.Success) return sale;
    if (info.status === FbrStatus.NotRequired || !info.payload) return sale;

    const cfg = await this.branches.getFbrConfig(sale.branch);
    const result = await this.post(
      info.payload as unknown as FbrInvoice,
      cfg.token ?? this.config.get<string>('FBR_TOKEN'),
    );
    info.attempts = (info.attempts ?? 0) + 1;
    info.lastAttemptAt = new Date();
    info.code = result.code;
    info.response = result.response;
    if (result.ok) {
      info.status = FbrStatus.Success;
      info.invoiceNumber = result.invoiceNumber;
      info.reportedAt = new Date();
    } else {
      info.status = FbrStatus.Failed;
      this.logger.warn(
        `FBR ${which === 'fbr' ? 'invoice' : 'credit note'} for ${sale.saleNo} failed: ${result.code ?? ''} ${result.response ?? ''}`,
      );
    }
    sale.markModified(which);
    await sale.save();
    return sale;
  }

  /**
   * Builds the credit note (InvoiceType 3, RefUSIN = original) for a voided
   * sale that FBR already has. Returns undefined if nothing must be sent.
   */
  creditNoteFor(sale: SaleDocument): FbrInfo | undefined {
    if (sale.fbr?.status !== FbrStatus.Success || !sale.fbr.payload) {
      return undefined;
    }
    const original = sale.fbr.payload as unknown as FbrInvoice;
    const usin = `${sale.saleNo}-CR`;
    const payload: FbrInvoice = {
      ...original,
      InvoiceNumber: '',
      USIN: usin,
      DateTime: original.DateTime,
      InvoiceType: FBR_INVOICE_CREDIT,
      RefUSIN: sale.saleNo,
      Items: original.Items.map((i) => ({
        ...i,
        InvoiceType: FBR_INVOICE_CREDIT,
        RefUSIN: sale.saleNo,
      })),
    };
    return {
      status: FbrStatus.Pending,
      posId: original.POSID,
      usin,
      attempts: 0,
      payload: payload as unknown as Record<string, unknown>,
    };
  }

  /** Re-sends every pending/failed invoice and credit note. */
  async retryAll(): Promise<{ tried: number; succeeded: number }> {
    const open = [FbrStatus.Pending, FbrStatus.Failed];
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
      for (const which of ['fbr', 'fbrCredit'] as const) {
        if (!open.includes(s[which]?.status as FbrStatus)) continue;
        tried++;
        const after = await this.report(s._id, which);
        if (after[which]?.status === FbrStatus.Success) succeeded++;
      }
    }
    return { tried, succeeded };
  }

  /** Counts by FBR status, optionally for one branch. */
  async status(branch?: string) {
    const match = branch ? { branch: new Types.ObjectId(branch) } : {};
    const rows = await this.saleModel
      .aggregate<{ _id: string; count: number }>([
        { $match: match },
        { $group: { _id: '$fbr.status', count: { $sum: 1 } } },
      ])
      .exec();
    const credit = await this.saleModel
      .aggregate<{ _id: string; count: number }>([
        { $match: { ...match, fbrCredit: { $exists: true } } },
        { $group: { _id: '$fbrCredit.status', count: { $sum: 1 } } },
      ])
      .exec();
    const failed = await this.saleModel
      .find({
        ...match,
        'fbr.status': { $in: [FbrStatus.Failed, FbrStatus.Pending] },
      })
      .select(
        'saleNo date total fbr.status fbr.code fbr.response fbr.attempts fbr.lastAttemptAt',
      )
      .sort({ date: -1 })
      .limit(50)
      .exec();
    return {
      mode: this.mode,
      invoices: Object.fromEntries(
        rows.map((r) => [r._id ?? 'not_required', r.count]),
      ),
      creditNotes: Object.fromEntries(credit.map((r) => [r._id, r.count])),
      needsAttention: failed,
    };
  }

  get mode(): string {
    return this.config.get<string>('FBR_MODE', 'sandbox');
  }

  private get url(): string {
    const custom = this.config.get<string>('FBR_API_URL');
    if (custom) return custom;
    const url = ENDPOINTS[this.mode];
    if (!url) {
      throw new BadRequestException(
        `FBR_MODE must be sandbox, production or local (got "${this.mode}")`,
      );
    }
    return url;
  }

  /**
   * POSTs an invoice. Success needs HTTP 2xx, Code "100" and a real invoice
   * number (FBR returns "Not Available" on some errors).
   */
  async post(invoice: FbrInvoice, token?: string): Promise<FbrResult> {
    const headers: Record<string, string> = {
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
      let body: Record<string, unknown> = {};
      try {
        body = JSON.parse(text) as Record<string, unknown>;
      } catch {
        return {
          ok: false,
          code: `HTTP_${res.status}`,
          response: text.slice(0, 500),
        };
      }
      const rawCode = body.Code;
      const code =
        typeof rawCode === 'string' || typeof rawCode === 'number'
          ? String(rawCode)
          : `HTTP_${res.status}`;
      const number = (body.InvoiceNumber ?? body.FBRInvoiceNumber) as
        string | undefined;
      const errors = body.Errors ? ` ${JSON.stringify(body.Errors)}` : '';
      const response =
        `${(body.Response as string) ?? (body.description as string) ?? ''}${errors}`.trim();
      const ok =
        res.ok && code === '100' && !!number && number !== 'Not Available';
      return { ok, code, response, invoiceNumber: ok ? number : undefined };
    } catch (err) {
      const e = err as Error;
      return {
        ok: false,
        code: e.name === 'TimeoutError' ? 'TIMEOUT' : 'NETWORK',
        response: e.message,
      };
    }
  }

  private async retryAllSafely() {
    if (this.retrying) return;
    this.retrying = true;
    try {
      const r = await this.retryAll();
      if (r.tried) {
        this.logger.log(`FBR retry: ${r.succeeded}/${r.tried} sent`);
      }
    } catch (err) {
      this.logger.error('FBR retry run failed', err as Error);
    } finally {
      this.retrying = false;
    }
  }
}
