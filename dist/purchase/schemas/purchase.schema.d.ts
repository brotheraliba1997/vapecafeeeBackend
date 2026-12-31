import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';
import { LineItem } from '../../common/schemas/line-item.schema';
export type PurchaseDocument = HydratedDocument<Purchase>;
export declare class Purchase {
    purchaseNo: string;
    branch: Types.ObjectId;
    createdBy?: Types.ObjectId;
    supplierName: string;
    supplierPhone?: string;
    items: LineItem[];
    subtotal: number;
    discount: number;
    total: number;
    date: Date;
    note?: string;
}
export declare const PurchaseSchema: MongooseSchema<Purchase, import("mongoose").Model<Purchase, any, any, any, any, any, Purchase & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Purchase, import("mongoose").Document<unknown, {}, Purchase, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Purchase & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    purchaseNo?: import("mongoose").SchemaDefinitionProperty<string, Purchase, import("mongoose").Document<unknown, {}, Purchase, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Purchase & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    branch?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Purchase, import("mongoose").Document<unknown, {}, Purchase, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Purchase & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    createdBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, Purchase, import("mongoose").Document<unknown, {}, Purchase, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Purchase & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    supplierName?: import("mongoose").SchemaDefinitionProperty<string, Purchase, import("mongoose").Document<unknown, {}, Purchase, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Purchase & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    supplierPhone?: import("mongoose").SchemaDefinitionProperty<string | undefined, Purchase, import("mongoose").Document<unknown, {}, Purchase, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Purchase & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    items?: import("mongoose").SchemaDefinitionProperty<LineItem[], Purchase, import("mongoose").Document<unknown, {}, Purchase, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Purchase & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    subtotal?: import("mongoose").SchemaDefinitionProperty<number, Purchase, import("mongoose").Document<unknown, {}, Purchase, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Purchase & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    discount?: import("mongoose").SchemaDefinitionProperty<number, Purchase, import("mongoose").Document<unknown, {}, Purchase, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Purchase & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    total?: import("mongoose").SchemaDefinitionProperty<number, Purchase, import("mongoose").Document<unknown, {}, Purchase, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Purchase & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    date?: import("mongoose").SchemaDefinitionProperty<Date, Purchase, import("mongoose").Document<unknown, {}, Purchase, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Purchase & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    note?: import("mongoose").SchemaDefinitionProperty<string | undefined, Purchase, import("mongoose").Document<unknown, {}, Purchase, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Purchase & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Purchase>;
