import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';
export type StockCountDocument = HydratedDocument<StockCount>;
export declare class CountItem {
    product: Types.ObjectId;
    productName: string;
    sku: string;
    systemQty: number;
    countedQty: number;
    difference: number;
    costPrice: number;
    valueDifference: number;
}
export declare class StockCount {
    countNo: string;
    branch: Types.ObjectId;
    items: CountItem[];
    shortageUnits: number;
    shortageValue: number;
    excessUnits: number;
    date: Date;
    note?: string;
    createdBy?: Types.ObjectId;
}
export declare const StockCountSchema: MongooseSchema<StockCount, import("mongoose").Model<StockCount, any, any, any, any, any, StockCount & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, StockCount, import("mongoose").Document<unknown, {}, StockCount, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<StockCount & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    countNo?: import("mongoose").SchemaDefinitionProperty<string, StockCount, import("mongoose").Document<unknown, {}, StockCount, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<StockCount & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    branch?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, StockCount, import("mongoose").Document<unknown, {}, StockCount, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<StockCount & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    items?: import("mongoose").SchemaDefinitionProperty<CountItem[], StockCount, import("mongoose").Document<unknown, {}, StockCount, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<StockCount & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    shortageUnits?: import("mongoose").SchemaDefinitionProperty<number, StockCount, import("mongoose").Document<unknown, {}, StockCount, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<StockCount & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    shortageValue?: import("mongoose").SchemaDefinitionProperty<number, StockCount, import("mongoose").Document<unknown, {}, StockCount, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<StockCount & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    excessUnits?: import("mongoose").SchemaDefinitionProperty<number, StockCount, import("mongoose").Document<unknown, {}, StockCount, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<StockCount & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    date?: import("mongoose").SchemaDefinitionProperty<Date, StockCount, import("mongoose").Document<unknown, {}, StockCount, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<StockCount & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    note?: import("mongoose").SchemaDefinitionProperty<string | undefined, StockCount, import("mongoose").Document<unknown, {}, StockCount, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<StockCount & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    createdBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, StockCount, import("mongoose").Document<unknown, {}, StockCount, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<StockCount & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, StockCount>;
