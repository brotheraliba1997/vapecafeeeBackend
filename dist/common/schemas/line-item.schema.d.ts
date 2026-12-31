import { Types, Schema as MongooseSchema } from 'mongoose';
export declare class LineItem {
    product: Types.ObjectId;
    productName: string;
    sku: string;
    quantity: number;
    unitPrice: number;
    costPrice: number;
    pctCode?: string;
    taxRate?: number;
    discount: number;
    offerName?: string;
    serials?: string[];
    lineTotal: number;
}
export declare const LineItemSchema: MongooseSchema<LineItem, import("mongoose").Model<LineItem, any, any, any, any, any, LineItem & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, LineItem, import("mongoose").Document<unknown, {}, LineItem, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<LineItem & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    product?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, LineItem, import("mongoose").Document<unknown, {}, LineItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LineItem & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    productName?: import("mongoose").SchemaDefinitionProperty<string, LineItem, import("mongoose").Document<unknown, {}, LineItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LineItem & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    sku?: import("mongoose").SchemaDefinitionProperty<string, LineItem, import("mongoose").Document<unknown, {}, LineItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LineItem & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    quantity?: import("mongoose").SchemaDefinitionProperty<number, LineItem, import("mongoose").Document<unknown, {}, LineItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LineItem & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    unitPrice?: import("mongoose").SchemaDefinitionProperty<number, LineItem, import("mongoose").Document<unknown, {}, LineItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LineItem & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    costPrice?: import("mongoose").SchemaDefinitionProperty<number, LineItem, import("mongoose").Document<unknown, {}, LineItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LineItem & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    pctCode?: import("mongoose").SchemaDefinitionProperty<string | undefined, LineItem, import("mongoose").Document<unknown, {}, LineItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LineItem & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    taxRate?: import("mongoose").SchemaDefinitionProperty<number | undefined, LineItem, import("mongoose").Document<unknown, {}, LineItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LineItem & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    discount?: import("mongoose").SchemaDefinitionProperty<number, LineItem, import("mongoose").Document<unknown, {}, LineItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LineItem & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    offerName?: import("mongoose").SchemaDefinitionProperty<string | undefined, LineItem, import("mongoose").Document<unknown, {}, LineItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LineItem & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    serials?: import("mongoose").SchemaDefinitionProperty<string[] | undefined, LineItem, import("mongoose").Document<unknown, {}, LineItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LineItem & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    lineTotal?: import("mongoose").SchemaDefinitionProperty<number, LineItem, import("mongoose").Document<unknown, {}, LineItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LineItem & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, LineItem>;
