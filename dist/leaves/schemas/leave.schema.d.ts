import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';
export type LeaveTypeDocument = HydratedDocument<LeaveType>;
export type LeaveRequestDocument = HydratedDocument<LeaveRequest>;
export declare class LeaveType {
    name: string;
    yearlyQuota: number | null;
    isPaid: boolean;
    isActive: boolean;
}
export declare const LeaveTypeSchema: MongooseSchema<LeaveType, import("mongoose").Model<LeaveType, any, any, any, any, any, LeaveType & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, LeaveType, import("mongoose").Document<unknown, {}, LeaveType, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<LeaveType & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    name?: import("mongoose").SchemaDefinitionProperty<string, LeaveType, import("mongoose").Document<unknown, {}, LeaveType, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LeaveType & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    yearlyQuota?: import("mongoose").SchemaDefinitionProperty<number | null, LeaveType, import("mongoose").Document<unknown, {}, LeaveType, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LeaveType & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    isPaid?: import("mongoose").SchemaDefinitionProperty<boolean, LeaveType, import("mongoose").Document<unknown, {}, LeaveType, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LeaveType & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    isActive?: import("mongoose").SchemaDefinitionProperty<boolean, LeaveType, import("mongoose").Document<unknown, {}, LeaveType, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LeaveType & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, LeaveType>;
export declare enum LeaveStatus {
    Pending = "pending",
    Approved = "approved",
    Rejected = "rejected",
    Cancelled = "cancelled"
}
export declare class LeaveRequest {
    employee: Types.ObjectId;
    branch: Types.ObjectId;
    leaveType: Types.ObjectId;
    fromDate: Date;
    toDate: Date;
    days: number;
    reason?: string;
    status: LeaveStatus;
    appliedBy?: Types.ObjectId;
    reviewedBy?: Types.ObjectId;
    reviewedAt?: Date;
    reviewNote?: string;
}
export declare const LeaveRequestSchema: MongooseSchema<LeaveRequest, import("mongoose").Model<LeaveRequest, any, any, any, any, any, LeaveRequest & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, LeaveRequest, import("mongoose").Document<unknown, {}, LeaveRequest, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<LeaveRequest & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    employee?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, LeaveRequest, import("mongoose").Document<unknown, {}, LeaveRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LeaveRequest & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    branch?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, LeaveRequest, import("mongoose").Document<unknown, {}, LeaveRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LeaveRequest & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    leaveType?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, LeaveRequest, import("mongoose").Document<unknown, {}, LeaveRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LeaveRequest & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    fromDate?: import("mongoose").SchemaDefinitionProperty<Date, LeaveRequest, import("mongoose").Document<unknown, {}, LeaveRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LeaveRequest & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    toDate?: import("mongoose").SchemaDefinitionProperty<Date, LeaveRequest, import("mongoose").Document<unknown, {}, LeaveRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LeaveRequest & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    days?: import("mongoose").SchemaDefinitionProperty<number, LeaveRequest, import("mongoose").Document<unknown, {}, LeaveRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LeaveRequest & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    reason?: import("mongoose").SchemaDefinitionProperty<string | undefined, LeaveRequest, import("mongoose").Document<unknown, {}, LeaveRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LeaveRequest & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<LeaveStatus, LeaveRequest, import("mongoose").Document<unknown, {}, LeaveRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LeaveRequest & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    appliedBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, LeaveRequest, import("mongoose").Document<unknown, {}, LeaveRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LeaveRequest & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    reviewedBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, LeaveRequest, import("mongoose").Document<unknown, {}, LeaveRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LeaveRequest & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    reviewedAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, LeaveRequest, import("mongoose").Document<unknown, {}, LeaveRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LeaveRequest & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    reviewNote?: import("mongoose").SchemaDefinitionProperty<string | undefined, LeaveRequest, import("mongoose").Document<unknown, {}, LeaveRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LeaveRequest & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, LeaveRequest>;
