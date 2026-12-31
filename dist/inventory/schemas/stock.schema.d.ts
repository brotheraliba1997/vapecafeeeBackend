import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';
export type StockDocument = HydratedDocument<Stock>;
export declare class Stock {
    product: Types.ObjectId;
    branch: Types.ObjectId;
    quantity: number;
}
export declare const StockSchema: MongooseSchema<Stock, import("mongoose").Model<Stock, any, any, any, any, any, Stock & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Stock, import("mongoose").Document<unknown, {}, Stock, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Stock & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    product?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Stock, import("mongoose").Document<unknown, {}, Stock, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Stock & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    branch?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Stock, import("mongoose").Document<unknown, {}, Stock, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Stock & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    quantity?: import("mongoose").SchemaDefinitionProperty<number, Stock, import("mongoose").Document<unknown, {}, Stock, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Stock & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Stock>;
