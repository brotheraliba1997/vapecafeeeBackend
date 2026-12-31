import { HydratedDocument } from 'mongoose';
export type PaymentMethodDocument = HydratedDocument<PaymentMethod>;
export declare enum PaymentKind {
    Cash = "cash",
    Card = "card",
    Bank = "bank",
    Wallet = "wallet",
    Cheque = "cheque",
    Credit = "credit",
    Other = "other"
}
export declare const FBR_MODE_FOR_KIND: Record<PaymentKind, number>;
export declare class PaymentMethod {
    name: string;
    kind: PaymentKind;
    fbrPaymentMode: number;
    requiresReference: boolean;
    accountDetails?: string;
    sortOrder: number;
    isActive: boolean;
}
export declare const PaymentMethodSchema: import("mongoose").Schema<PaymentMethod, import("mongoose").Model<PaymentMethod, any, any, any, any, any, PaymentMethod & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, PaymentMethod, import("mongoose").Document<unknown, {}, PaymentMethod, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<PaymentMethod & {
    _id: import("mongoose").Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    name?: import("mongoose").SchemaDefinitionProperty<string, PaymentMethod, import("mongoose").Document<unknown, {}, PaymentMethod, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PaymentMethod & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    kind?: import("mongoose").SchemaDefinitionProperty<PaymentKind, PaymentMethod, import("mongoose").Document<unknown, {}, PaymentMethod, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PaymentMethod & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    fbrPaymentMode?: import("mongoose").SchemaDefinitionProperty<number, PaymentMethod, import("mongoose").Document<unknown, {}, PaymentMethod, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PaymentMethod & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    requiresReference?: import("mongoose").SchemaDefinitionProperty<boolean, PaymentMethod, import("mongoose").Document<unknown, {}, PaymentMethod, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PaymentMethod & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    accountDetails?: import("mongoose").SchemaDefinitionProperty<string | undefined, PaymentMethod, import("mongoose").Document<unknown, {}, PaymentMethod, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PaymentMethod & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    sortOrder?: import("mongoose").SchemaDefinitionProperty<number, PaymentMethod, import("mongoose").Document<unknown, {}, PaymentMethod, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PaymentMethod & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    isActive?: import("mongoose").SchemaDefinitionProperty<boolean, PaymentMethod, import("mongoose").Document<unknown, {}, PaymentMethod, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PaymentMethod & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, PaymentMethod>;
