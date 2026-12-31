import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';
export type StockTransferDocument = HydratedDocument<StockTransfer>;
export declare class TransferItem {
    product: Types.ObjectId;
    productName: string;
    sku: string;
    quantity: number;
}
export declare class StockTransfer {
    transferNo: string;
    fromBranch: Types.ObjectId;
    toBranch: Types.ObjectId;
    items: TransferItem[];
    date: Date;
    note?: string;
    createdBy?: Types.ObjectId;
}
export declare const StockTransferSchema: MongooseSchema<StockTransfer, import("mongoose").Model<StockTransfer, any, any, any, any, any, StockTransfer & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, StockTransfer, import("mongoose").Document<unknown, {}, StockTransfer, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<StockTransfer & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    transferNo?: import("mongoose").SchemaDefinitionProperty<string, StockTransfer, import("mongoose").Document<unknown, {}, StockTransfer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<StockTransfer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    fromBranch?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, StockTransfer, import("mongoose").Document<unknown, {}, StockTransfer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<StockTransfer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    toBranch?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, StockTransfer, import("mongoose").Document<unknown, {}, StockTransfer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<StockTransfer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    items?: import("mongoose").SchemaDefinitionProperty<TransferItem[], StockTransfer, import("mongoose").Document<unknown, {}, StockTransfer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<StockTransfer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    date?: import("mongoose").SchemaDefinitionProperty<Date, StockTransfer, import("mongoose").Document<unknown, {}, StockTransfer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<StockTransfer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    note?: import("mongoose").SchemaDefinitionProperty<string | undefined, StockTransfer, import("mongoose").Document<unknown, {}, StockTransfer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<StockTransfer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    createdBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, StockTransfer, import("mongoose").Document<unknown, {}, StockTransfer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<StockTransfer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, StockTransfer>;
