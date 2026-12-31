import { OnApplicationBootstrap, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Model, Types } from 'mongoose';
import { FbrInfo, Sale, SaleDocument } from '../sale/schemas/sale.schema';
import { BranchesService } from '../branches/branches.service';
import { FbrInvoice } from './fbr.payload';
export interface FbrResult {
    ok: boolean;
    invoiceNumber?: string;
    code?: string;
    response?: string;
}
export declare class FbrService implements OnApplicationBootstrap, OnModuleDestroy {
    private readonly saleModel;
    private readonly branches;
    private readonly config;
    private readonly logger;
    private timer?;
    private retrying;
    constructor(saleModel: Model<Sale>, branches: BranchesService, config: ConfigService);
    onApplicationBootstrap(): void;
    onModuleDestroy(): void;
    get serviceFee(): number;
    get defaultTaxRate(): number;
    private get defaultPctCode();
    prepare(branch: string | Types.ObjectId, sale: {
        saleNo: string;
        date: Date;
        items: Sale['items'];
        billLevelDiscount: number;
        paymentMode: number;
        buyer?: {
            ntn?: string;
            cnic?: string;
            name?: string;
            phone?: string;
        };
    }): Promise<FbrInfo>;
    report(saleId: string | Types.ObjectId, which?: 'fbr' | 'fbrCredit'): Promise<SaleDocument>;
    creditNoteFor(sale: SaleDocument): FbrInfo | undefined;
    retryAll(): Promise<{
        tried: number;
        succeeded: number;
    }>;
    status(branch?: string): Promise<{
        mode: string;
        invoices: {
            [k: string]: number;
        };
        creditNotes: {
            [k: string]: number;
        };
        needsAttention: (import("mongoose").Document<unknown, {}, Sale, {}, import("mongoose").DefaultSchemaOptions> & Sale & {
            _id: Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        })[];
    }>;
    get mode(): string;
    private get url();
    post(invoice: FbrInvoice, token?: string): Promise<FbrResult>;
    private retryAllSafely;
}
