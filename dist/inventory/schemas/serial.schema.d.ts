import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';
export type SerialUnitDocument = HydratedDocument<SerialUnit>;
export declare enum SerialStatus {
    InStock = "in_stock",
    Sold = "sold"
}
export declare class SerialUnit {
    serial: string;
    product: Types.ObjectId;
    branch?: Types.ObjectId;
    status: SerialStatus;
    sale?: Types.ObjectId | null;
    saleNo?: string | null;
    soldAt?: Date | null;
    customerName?: string | null;
    customerPhone?: string | null;
    note?: string;
    addedBy?: Types.ObjectId;
}
export declare const SerialUnitSchema: MongooseSchema<SerialUnit, import("mongoose").Model<SerialUnit, any, any, any, any, any, SerialUnit & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, SerialUnit, import("mongoose").Document<unknown, {}, SerialUnit, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<SerialUnit & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    serial?: import("mongoose").SchemaDefinitionProperty<string, SerialUnit, import("mongoose").Document<unknown, {}, SerialUnit, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<SerialUnit & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    product?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, SerialUnit, import("mongoose").Document<unknown, {}, SerialUnit, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<SerialUnit & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    branch?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, SerialUnit, import("mongoose").Document<unknown, {}, SerialUnit, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<SerialUnit & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<SerialStatus, SerialUnit, import("mongoose").Document<unknown, {}, SerialUnit, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<SerialUnit & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    sale?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | null | undefined, SerialUnit, import("mongoose").Document<unknown, {}, SerialUnit, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<SerialUnit & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    saleNo?: import("mongoose").SchemaDefinitionProperty<string | null | undefined, SerialUnit, import("mongoose").Document<unknown, {}, SerialUnit, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<SerialUnit & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    soldAt?: import("mongoose").SchemaDefinitionProperty<Date | null | undefined, SerialUnit, import("mongoose").Document<unknown, {}, SerialUnit, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<SerialUnit & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    customerName?: import("mongoose").SchemaDefinitionProperty<string | null | undefined, SerialUnit, import("mongoose").Document<unknown, {}, SerialUnit, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<SerialUnit & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    customerPhone?: import("mongoose").SchemaDefinitionProperty<string | null | undefined, SerialUnit, import("mongoose").Document<unknown, {}, SerialUnit, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<SerialUnit & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    note?: import("mongoose").SchemaDefinitionProperty<string | undefined, SerialUnit, import("mongoose").Document<unknown, {}, SerialUnit, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<SerialUnit & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    addedBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, SerialUnit, import("mongoose").Document<unknown, {}, SerialUnit, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<SerialUnit & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, SerialUnit>;
