import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';
export type PayslipDocument = HydratedDocument<Payslip>;
export declare enum PayslipStatus {
    Draft = "draft",
    Paid = "paid"
}
export declare class LoanDeduction {
    loan: Types.ObjectId;
    loanNo: string;
    type: string;
    amount: number;
}
export declare class Payslip {
    employee: Types.ObjectId;
    branch: Types.ObjectId;
    month: string;
    basicSalary: number;
    allowance: number;
    bonus: number;
    grossSalary: number;
    unpaidLeaveDays: number;
    leaveDeduction: number;
    absentDays: number;
    halfDays: number;
    lateCount: number;
    lateDeductionDays: number;
    attendanceDeduction: number;
    daysNotEmployed: number;
    notEmployedDeduction: number;
    otherDeduction: number;
    loanDeductions: LoanDeduction[];
    loanDeductionTotal: number;
    netSalary: number;
    status: PayslipStatus;
    paidAt?: Date;
    note?: string;
}
export declare const PayslipSchema: MongooseSchema<Payslip, import("mongoose").Model<Payslip, any, any, any, any, any, Payslip & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Payslip, import("mongoose").Document<unknown, {}, Payslip, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Payslip & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    employee?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Payslip, import("mongoose").Document<unknown, {}, Payslip, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Payslip & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    branch?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Payslip, import("mongoose").Document<unknown, {}, Payslip, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Payslip & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    month?: import("mongoose").SchemaDefinitionProperty<string, Payslip, import("mongoose").Document<unknown, {}, Payslip, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Payslip & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    basicSalary?: import("mongoose").SchemaDefinitionProperty<number, Payslip, import("mongoose").Document<unknown, {}, Payslip, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Payslip & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    allowance?: import("mongoose").SchemaDefinitionProperty<number, Payslip, import("mongoose").Document<unknown, {}, Payslip, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Payslip & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    bonus?: import("mongoose").SchemaDefinitionProperty<number, Payslip, import("mongoose").Document<unknown, {}, Payslip, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Payslip & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    grossSalary?: import("mongoose").SchemaDefinitionProperty<number, Payslip, import("mongoose").Document<unknown, {}, Payslip, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Payslip & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    unpaidLeaveDays?: import("mongoose").SchemaDefinitionProperty<number, Payslip, import("mongoose").Document<unknown, {}, Payslip, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Payslip & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    leaveDeduction?: import("mongoose").SchemaDefinitionProperty<number, Payslip, import("mongoose").Document<unknown, {}, Payslip, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Payslip & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    absentDays?: import("mongoose").SchemaDefinitionProperty<number, Payslip, import("mongoose").Document<unknown, {}, Payslip, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Payslip & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    halfDays?: import("mongoose").SchemaDefinitionProperty<number, Payslip, import("mongoose").Document<unknown, {}, Payslip, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Payslip & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    lateCount?: import("mongoose").SchemaDefinitionProperty<number, Payslip, import("mongoose").Document<unknown, {}, Payslip, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Payslip & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    lateDeductionDays?: import("mongoose").SchemaDefinitionProperty<number, Payslip, import("mongoose").Document<unknown, {}, Payslip, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Payslip & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    attendanceDeduction?: import("mongoose").SchemaDefinitionProperty<number, Payslip, import("mongoose").Document<unknown, {}, Payslip, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Payslip & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    daysNotEmployed?: import("mongoose").SchemaDefinitionProperty<number, Payslip, import("mongoose").Document<unknown, {}, Payslip, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Payslip & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    notEmployedDeduction?: import("mongoose").SchemaDefinitionProperty<number, Payslip, import("mongoose").Document<unknown, {}, Payslip, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Payslip & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    otherDeduction?: import("mongoose").SchemaDefinitionProperty<number, Payslip, import("mongoose").Document<unknown, {}, Payslip, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Payslip & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    loanDeductions?: import("mongoose").SchemaDefinitionProperty<LoanDeduction[], Payslip, import("mongoose").Document<unknown, {}, Payslip, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Payslip & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    loanDeductionTotal?: import("mongoose").SchemaDefinitionProperty<number, Payslip, import("mongoose").Document<unknown, {}, Payslip, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Payslip & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    netSalary?: import("mongoose").SchemaDefinitionProperty<number, Payslip, import("mongoose").Document<unknown, {}, Payslip, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Payslip & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<PayslipStatus, Payslip, import("mongoose").Document<unknown, {}, Payslip, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Payslip & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    paidAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, Payslip, import("mongoose").Document<unknown, {}, Payslip, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Payslip & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    note?: import("mongoose").SchemaDefinitionProperty<string | undefined, Payslip, import("mongoose").Document<unknown, {}, Payslip, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Payslip & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Payslip>;
