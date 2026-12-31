import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
export type CustomerDocument = HydratedDocument<Customer>;
export declare class Customer {
    name: string;
    phone?: string;
    cnic?: string;
    ntn?: string;
    address?: string;
    creditLimit: number | null;
    note?: string;
    isActive: boolean;
}
export declare const CustomerSchema: MongooseSchema<Customer, import("mongoose").Model<Customer, any, any, any, any, any, Customer & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Customer, import("mongoose").Document<unknown, {}, Customer, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Customer & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    name?: import("mongoose").SchemaDefinitionProperty<string, Customer, import("mongoose").Document<unknown, {}, Customer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Customer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    phone?: import("mongoose").SchemaDefinitionProperty<string | undefined, Customer, import("mongoose").Document<unknown, {}, Customer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Customer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    cnic?: import("mongoose").SchemaDefinitionProperty<string | undefined, Customer, import("mongoose").Document<unknown, {}, Customer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Customer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    ntn?: import("mongoose").SchemaDefinitionProperty<string | undefined, Customer, import("mongoose").Document<unknown, {}, Customer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Customer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    address?: import("mongoose").SchemaDefinitionProperty<string | undefined, Customer, import("mongoose").Document<unknown, {}, Customer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Customer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    creditLimit?: import("mongoose").SchemaDefinitionProperty<number | null, Customer, import("mongoose").Document<unknown, {}, Customer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Customer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    note?: import("mongoose").SchemaDefinitionProperty<string | undefined, Customer, import("mongoose").Document<unknown, {}, Customer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Customer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    isActive?: import("mongoose").SchemaDefinitionProperty<boolean, Customer, import("mongoose").Document<unknown, {}, Customer, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Customer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Customer>;
export type CustomerPaymentDocument = HydratedDocument<CustomerPayment>;
export declare class CustomerPayment {
    receiptNo: string;
    customer: Types.ObjectId;
    branch: Types.ObjectId;
    amount: number;
    paymentMethod: Types.ObjectId;
    paymentMethodName: string;
    paymentKind: string;
    reference?: string;
    date: Date;
    note?: string;
    createdBy?: Types.ObjectId;
}
export declare const CustomerPaymentSchema: MongooseSchema<CustomerPayment, import("mongoose").Model<CustomerPayment, any, any, any, any, any, CustomerPayment & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, CustomerPayment, import("mongoose").Document<unknown, {}, CustomerPayment, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<CustomerPayment & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    receiptNo?: import("mongoose").SchemaDefinitionProperty<string, CustomerPayment, import("mongoose").Document<unknown, {}, CustomerPayment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CustomerPayment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    customer?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, CustomerPayment, import("mongoose").Document<unknown, {}, CustomerPayment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CustomerPayment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    branch?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, CustomerPayment, import("mongoose").Document<unknown, {}, CustomerPayment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CustomerPayment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    amount?: import("mongoose").SchemaDefinitionProperty<number, CustomerPayment, import("mongoose").Document<unknown, {}, CustomerPayment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CustomerPayment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    paymentMethod?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, CustomerPayment, import("mongoose").Document<unknown, {}, CustomerPayment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CustomerPayment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    paymentMethodName?: import("mongoose").SchemaDefinitionProperty<string, CustomerPayment, import("mongoose").Document<unknown, {}, CustomerPayment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CustomerPayment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    paymentKind?: import("mongoose").SchemaDefinitionProperty<string, CustomerPayment, import("mongoose").Document<unknown, {}, CustomerPayment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CustomerPayment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    reference?: import("mongoose").SchemaDefinitionProperty<string | undefined, CustomerPayment, import("mongoose").Document<unknown, {}, CustomerPayment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CustomerPayment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    date?: import("mongoose").SchemaDefinitionProperty<Date, CustomerPayment, import("mongoose").Document<unknown, {}, CustomerPayment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CustomerPayment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    note?: import("mongoose").SchemaDefinitionProperty<string | undefined, CustomerPayment, import("mongoose").Document<unknown, {}, CustomerPayment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CustomerPayment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    createdBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, CustomerPayment, import("mongoose").Document<unknown, {}, CustomerPayment, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CustomerPayment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, CustomerPayment>;
