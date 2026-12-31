import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';
export declare enum TxnType {
    Expense = "expense",
    Income = "income"
}
export declare enum PaymentMethod {
    Cash = "cash",
    Bank = "bank",
    Card = "card",
    Other = "other"
}
export type FinanceCategoryDocument = HydratedDocument<FinanceCategory>;
export declare class FinanceCategory {
    name: string;
    type: TxnType;
    isActive: boolean;
}
export declare const FinanceCategorySchema: MongooseSchema<FinanceCategory, import("mongoose").Model<FinanceCategory, any, any, any, any, any, FinanceCategory & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, FinanceCategory, import("mongoose").Document<unknown, {}, FinanceCategory, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<FinanceCategory & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    name?: import("mongoose").SchemaDefinitionProperty<string, FinanceCategory, import("mongoose").Document<unknown, {}, FinanceCategory, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<FinanceCategory & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    type?: import("mongoose").SchemaDefinitionProperty<TxnType, FinanceCategory, import("mongoose").Document<unknown, {}, FinanceCategory, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<FinanceCategory & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    isActive?: import("mongoose").SchemaDefinitionProperty<boolean, FinanceCategory, import("mongoose").Document<unknown, {}, FinanceCategory, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<FinanceCategory & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, FinanceCategory>;
export declare enum TxnSource {
    Manual = "manual",
    Recurring = "recurring",
    Bill = "bill",
    Partner = "partner"
}
export type TransactionDocument = HydratedDocument<Transaction>;
export declare class Transaction {
    txnNo: string;
    type: TxnType;
    category: Types.ObjectId;
    branch: Types.ObjectId;
    amount: number;
    date: Date;
    paymentMethod: PaymentMethod;
    description?: string;
    reference?: string;
    source: TxnSource;
    recurringExpense?: Types.ObjectId;
    periodDate?: Date;
    bill?: Types.ObjectId;
    createdBy?: Types.ObjectId;
}
export declare const TransactionSchema: MongooseSchema<Transaction, import("mongoose").Model<Transaction, any, any, any, any, any, Transaction & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Transaction, import("mongoose").Document<unknown, {}, Transaction, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Transaction & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    txnNo?: import("mongoose").SchemaDefinitionProperty<string, Transaction, import("mongoose").Document<unknown, {}, Transaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Transaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    type?: import("mongoose").SchemaDefinitionProperty<TxnType, Transaction, import("mongoose").Document<unknown, {}, Transaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Transaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    category?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Transaction, import("mongoose").Document<unknown, {}, Transaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Transaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    branch?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Transaction, import("mongoose").Document<unknown, {}, Transaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Transaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    amount?: import("mongoose").SchemaDefinitionProperty<number, Transaction, import("mongoose").Document<unknown, {}, Transaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Transaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    date?: import("mongoose").SchemaDefinitionProperty<Date, Transaction, import("mongoose").Document<unknown, {}, Transaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Transaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    paymentMethod?: import("mongoose").SchemaDefinitionProperty<PaymentMethod, Transaction, import("mongoose").Document<unknown, {}, Transaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Transaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    description?: import("mongoose").SchemaDefinitionProperty<string | undefined, Transaction, import("mongoose").Document<unknown, {}, Transaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Transaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    reference?: import("mongoose").SchemaDefinitionProperty<string | undefined, Transaction, import("mongoose").Document<unknown, {}, Transaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Transaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    source?: import("mongoose").SchemaDefinitionProperty<TxnSource, Transaction, import("mongoose").Document<unknown, {}, Transaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Transaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    recurringExpense?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, Transaction, import("mongoose").Document<unknown, {}, Transaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Transaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    periodDate?: import("mongoose").SchemaDefinitionProperty<Date | undefined, Transaction, import("mongoose").Document<unknown, {}, Transaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Transaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    bill?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, Transaction, import("mongoose").Document<unknown, {}, Transaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Transaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    createdBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, Transaction, import("mongoose").Document<unknown, {}, Transaction, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Transaction & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Transaction>;
export declare enum Frequency {
    Daily = "daily",
    Weekly = "weekly",
    Monthly = "monthly",
    Yearly = "yearly"
}
export type RecurringExpenseDocument = HydratedDocument<RecurringExpense>;
export declare class RecurringExpense {
    name: string;
    category: Types.ObjectId;
    branch: Types.ObjectId;
    amount: number;
    frequency: Frequency;
    startDate: Date;
    endDate?: Date;
    nextRunDate: Date;
    lastRunAt?: Date;
    paymentMethod: PaymentMethod;
    description?: string;
    isActive: boolean;
    createdBy?: Types.ObjectId;
}
export declare const RecurringExpenseSchema: MongooseSchema<RecurringExpense, import("mongoose").Model<RecurringExpense, any, any, any, any, any, RecurringExpense & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, RecurringExpense, import("mongoose").Document<unknown, {}, RecurringExpense, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<RecurringExpense & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    name?: import("mongoose").SchemaDefinitionProperty<string, RecurringExpense, import("mongoose").Document<unknown, {}, RecurringExpense, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RecurringExpense & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    category?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, RecurringExpense, import("mongoose").Document<unknown, {}, RecurringExpense, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RecurringExpense & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    branch?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, RecurringExpense, import("mongoose").Document<unknown, {}, RecurringExpense, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RecurringExpense & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    amount?: import("mongoose").SchemaDefinitionProperty<number, RecurringExpense, import("mongoose").Document<unknown, {}, RecurringExpense, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RecurringExpense & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    frequency?: import("mongoose").SchemaDefinitionProperty<Frequency, RecurringExpense, import("mongoose").Document<unknown, {}, RecurringExpense, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RecurringExpense & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    startDate?: import("mongoose").SchemaDefinitionProperty<Date, RecurringExpense, import("mongoose").Document<unknown, {}, RecurringExpense, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RecurringExpense & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    endDate?: import("mongoose").SchemaDefinitionProperty<Date | undefined, RecurringExpense, import("mongoose").Document<unknown, {}, RecurringExpense, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RecurringExpense & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    nextRunDate?: import("mongoose").SchemaDefinitionProperty<Date, RecurringExpense, import("mongoose").Document<unknown, {}, RecurringExpense, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RecurringExpense & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    lastRunAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, RecurringExpense, import("mongoose").Document<unknown, {}, RecurringExpense, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RecurringExpense & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    paymentMethod?: import("mongoose").SchemaDefinitionProperty<PaymentMethod, RecurringExpense, import("mongoose").Document<unknown, {}, RecurringExpense, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RecurringExpense & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    description?: import("mongoose").SchemaDefinitionProperty<string | undefined, RecurringExpense, import("mongoose").Document<unknown, {}, RecurringExpense, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RecurringExpense & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    isActive?: import("mongoose").SchemaDefinitionProperty<boolean, RecurringExpense, import("mongoose").Document<unknown, {}, RecurringExpense, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RecurringExpense & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    createdBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, RecurringExpense, import("mongoose").Document<unknown, {}, RecurringExpense, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RecurringExpense & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, RecurringExpense>;
export declare enum BillType {
    Electricity = "electricity",
    Gas = "gas",
    Water = "water",
    Internet = "internet",
    Phone = "phone",
    Rent = "rent",
    Other = "other"
}
export declare enum BillStatus {
    Unpaid = "unpaid",
    Paid = "paid"
}
export type BillDocument = HydratedDocument<Bill>;
export declare class Bill {
    billNo: string;
    branch: Types.ObjectId;
    billType: BillType;
    provider?: string;
    accountNumber?: string;
    billingMonth?: string;
    amount: number;
    dueDate?: Date;
    isPrepaid: boolean;
    units?: number;
    token?: string;
    status: BillStatus;
    paidDate?: Date;
    paymentMethod?: PaymentMethod;
    transaction?: Types.ObjectId;
    note?: string;
    createdBy?: Types.ObjectId;
}
export declare const BillSchema: MongooseSchema<Bill, import("mongoose").Model<Bill, any, any, any, any, any, Bill & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Bill, import("mongoose").Document<unknown, {}, Bill, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Bill & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    billNo?: import("mongoose").SchemaDefinitionProperty<string, Bill, import("mongoose").Document<unknown, {}, Bill, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Bill & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    branch?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Bill, import("mongoose").Document<unknown, {}, Bill, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Bill & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    billType?: import("mongoose").SchemaDefinitionProperty<BillType, Bill, import("mongoose").Document<unknown, {}, Bill, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Bill & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    provider?: import("mongoose").SchemaDefinitionProperty<string | undefined, Bill, import("mongoose").Document<unknown, {}, Bill, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Bill & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    accountNumber?: import("mongoose").SchemaDefinitionProperty<string | undefined, Bill, import("mongoose").Document<unknown, {}, Bill, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Bill & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    billingMonth?: import("mongoose").SchemaDefinitionProperty<string | undefined, Bill, import("mongoose").Document<unknown, {}, Bill, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Bill & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    amount?: import("mongoose").SchemaDefinitionProperty<number, Bill, import("mongoose").Document<unknown, {}, Bill, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Bill & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    dueDate?: import("mongoose").SchemaDefinitionProperty<Date | undefined, Bill, import("mongoose").Document<unknown, {}, Bill, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Bill & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    isPrepaid?: import("mongoose").SchemaDefinitionProperty<boolean, Bill, import("mongoose").Document<unknown, {}, Bill, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Bill & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    units?: import("mongoose").SchemaDefinitionProperty<number | undefined, Bill, import("mongoose").Document<unknown, {}, Bill, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Bill & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    token?: import("mongoose").SchemaDefinitionProperty<string | undefined, Bill, import("mongoose").Document<unknown, {}, Bill, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Bill & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<BillStatus, Bill, import("mongoose").Document<unknown, {}, Bill, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Bill & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    paidDate?: import("mongoose").SchemaDefinitionProperty<Date | undefined, Bill, import("mongoose").Document<unknown, {}, Bill, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Bill & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    paymentMethod?: import("mongoose").SchemaDefinitionProperty<PaymentMethod | undefined, Bill, import("mongoose").Document<unknown, {}, Bill, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Bill & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    transaction?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, Bill, import("mongoose").Document<unknown, {}, Bill, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Bill & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    note?: import("mongoose").SchemaDefinitionProperty<string | undefined, Bill, import("mongoose").Document<unknown, {}, Bill, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Bill & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    createdBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, Bill, import("mongoose").Document<unknown, {}, Bill, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Bill & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Bill>;
