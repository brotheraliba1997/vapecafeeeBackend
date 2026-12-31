import { StreamableFile } from '@nestjs/common';
import { SaleService } from './sale.service';
import { InvoiceService } from './invoice.service';
import { CreateSaleDto } from './dto/create-sale.dto';
import { UpdateSaleDto } from './dto/update-sale.dto';
import type { AuthUser } from '../auth/auth.types';
export declare class SaleController {
    private readonly saleService;
    private readonly invoiceService;
    constructor(saleService: SaleService, invoiceService: InvoiceService);
    create(dto: CreateSaleDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/sale.schema").Sale, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/sale.schema").Sale & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(user: AuthUser, branch?: string, from?: string, to?: string, customer?: string, includeVoid?: string, fbrStatus?: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/sale.schema").Sale, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/sale.schema").Sale & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    summary(user: AuthUser, branch?: string, from?: string, to?: string): Promise<{
        byBranch: {
            [x: string]: unknown;
        }[];
        byPayment: object[];
    }>;
    findOne(id: string, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/sale.schema").Sale, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/sale.schema").Sale & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    invoice(id: string, user: AuthUser, download?: string): Promise<StreamableFile>;
    update(id: string, dto: UpdateSaleDto, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/sale.schema").Sale, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/sale.schema").Sale & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    void(id: string, user: AuthUser, reason?: string): Promise<import("mongoose").Document<unknown, {}, import("./schemas/sale.schema").Sale, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/sale.schema").Sale & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
}
