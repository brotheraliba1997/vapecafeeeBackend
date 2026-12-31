import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';
export type LoanDocument = HydratedDocument<Loan>;
export declare enum LoanType {
    Loan = "loan",
    Advance = "advance"
}
export declare enum LoanStatus {
    Active = "active",
    Closed = "closed"
}
export declare class Repayment {
    amount: number;
    date: Date;
    source: 'payroll' | 'manual';
    payslip?: Types.ObjectId;
    note?: string;
}
export declare class Loan {
    loanNo: string;
    type: LoanType;
    employee: Types.ObjectId;
    branch: Types.ObjectId;
    amount: number;
    installmentAmount: number;
    repaid: number;
    status: LoanStatus;
    date: Date;
    reason?: string;
    repayments: Repayment[];
    createdBy?: Types.ObjectId;
}
export declare const LoanSchema: MongooseSchema<Loan, import("mongoose").Model<Loan, any, any, any, any, any, Loan & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Loan, import("mongoose").Document<unknown, {}, Loan, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Loan & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    loanNo?: import("mongoose").SchemaDefinitionProperty<string, Loan, import("mongoose").Document<unknown, {}, Loan, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Loan & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    type?: import("mongoose").SchemaDefinitionProperty<LoanType, Loan, import("mongoose").Document<unknown, {}, Loan, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Loan & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    employee?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Loan, import("mongoose").Document<unknown, {}, Loan, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Loan & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    branch?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Loan, import("mongoose").Document<unknown, {}, Loan, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Loan & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    amount?: import("mongoose").SchemaDefinitionProperty<number, Loan, import("mongoose").Document<unknown, {}, Loan, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Loan & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    installmentAmount?: import("mongoose").SchemaDefinitionProperty<number, Loan, import("mongoose").Document<unknown, {}, Loan, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Loan & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    repaid?: import("mongoose").SchemaDefinitionProperty<number, Loan, import("mongoose").Document<unknown, {}, Loan, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Loan & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<LoanStatus, Loan, import("mongoose").Document<unknown, {}, Loan, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Loan & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    date?: import("mongoose").SchemaDefinitionProperty<Date, Loan, import("mongoose").Document<unknown, {}, Loan, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Loan & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    reason?: import("mongoose").SchemaDefinitionProperty<string | undefined, Loan, import("mongoose").Document<unknown, {}, Loan, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Loan & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    repayments?: import("mongoose").SchemaDefinitionProperty<Repayment[], Loan, import("mongoose").Document<unknown, {}, Loan, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Loan & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    createdBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, Loan, import("mongoose").Document<unknown, {}, Loan, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Loan & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Loan>;
