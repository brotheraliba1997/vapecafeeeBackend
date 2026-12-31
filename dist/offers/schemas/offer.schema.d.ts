import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';
export type OfferDocument = HydratedDocument<Offer>;
export declare enum OfferScope {
    Product = "product",
    Category = "category",
    Bill = "bill"
}
export declare enum DiscountType {
    Percentage = "percentage",
    Fixed = "fixed"
}
export declare class Offer {
    name: string;
    description?: string;
    scope: OfferScope;
    discountType: DiscountType;
    value: number;
    products: Types.ObjectId[];
    categories: Types.ObjectId[];
    minBillAmount: number;
    maxDiscount?: number;
    startDate?: Date;
    endDate?: Date;
    isActive: boolean;
}
export declare const OfferSchema: MongooseSchema<Offer, import("mongoose").Model<Offer, any, any, any, any, any, Offer & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Offer, import("mongoose").Document<unknown, {}, Offer, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Offer & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    name?: import("mongoose").SchemaDefinitionProperty<string, Offer, import("mongoose").Document<unknown, {}, Offer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Offer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    description?: import("mongoose").SchemaDefinitionProperty<string | undefined, Offer, import("mongoose").Document<unknown, {}, Offer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Offer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    scope?: import("mongoose").SchemaDefinitionProperty<OfferScope, Offer, import("mongoose").Document<unknown, {}, Offer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Offer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    discountType?: import("mongoose").SchemaDefinitionProperty<DiscountType, Offer, import("mongoose").Document<unknown, {}, Offer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Offer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    value?: import("mongoose").SchemaDefinitionProperty<number, Offer, import("mongoose").Document<unknown, {}, Offer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Offer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    products?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId[], Offer, import("mongoose").Document<unknown, {}, Offer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Offer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    categories?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId[], Offer, import("mongoose").Document<unknown, {}, Offer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Offer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    minBillAmount?: import("mongoose").SchemaDefinitionProperty<number, Offer, import("mongoose").Document<unknown, {}, Offer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Offer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    maxDiscount?: import("mongoose").SchemaDefinitionProperty<number | undefined, Offer, import("mongoose").Document<unknown, {}, Offer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Offer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    startDate?: import("mongoose").SchemaDefinitionProperty<Date | undefined, Offer, import("mongoose").Document<unknown, {}, Offer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Offer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    endDate?: import("mongoose").SchemaDefinitionProperty<Date | undefined, Offer, import("mongoose").Document<unknown, {}, Offer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Offer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    isActive?: import("mongoose").SchemaDefinitionProperty<boolean, Offer, import("mongoose").Document<unknown, {}, Offer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Offer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Offer>;
