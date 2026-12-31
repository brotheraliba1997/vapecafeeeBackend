import { OnModuleInit } from '@nestjs/common';
import { Model } from 'mongoose';
import { PaymentKind, PaymentMethod, PaymentMethodDocument } from './payment-method.schema';
export declare class CreatePaymentMethodDto {
    name: string;
    kind: PaymentKind;
    fbrPaymentMode?: number;
    requiresReference?: boolean;
    accountDetails?: string;
    sortOrder?: number;
    isActive?: boolean;
}
declare const UpdatePaymentMethodDto_base: import("@nestjs/mapped-types", { with: { "resolution-mode": "import" } }).MappedType<Partial<CreatePaymentMethodDto>>;
export declare class UpdatePaymentMethodDto extends UpdatePaymentMethodDto_base {
}
export declare class PaymentMethodsService implements OnModuleInit {
    private readonly model;
    constructor(model: Model<PaymentMethod>);
    onModuleInit(): Promise<void>;
    create(dto: CreatePaymentMethodDto): Promise<import("mongoose").Document<unknown, {}, PaymentMethod, {}, import("mongoose").DefaultSchemaOptions> & PaymentMethod & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(active?: string): Promise<(import("mongoose").Document<unknown, {}, PaymentMethod, {}, import("mongoose").DefaultSchemaOptions> & PaymentMethod & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findOne(id: string): Promise<PaymentMethodDocument>;
    resolveForSale(id?: string): Promise<PaymentMethodDocument>;
    update(id: string, dto: UpdatePaymentMethodDto): Promise<import("mongoose").Document<unknown, {}, PaymentMethod, {}, import("mongoose").DefaultSchemaOptions> & PaymentMethod & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
}
export {};
