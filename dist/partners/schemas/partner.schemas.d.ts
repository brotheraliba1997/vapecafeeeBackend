import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';
export type PartnerDocument = HydratedDocument<Partner>;
export declare class Partner {
    name: string;
    cnic?: string;
    phone?: string;
    isActive: boolean;
}
export declare const PartnerSchema: MongooseSchema<Partner, import("mongoose").Model<Partner, any, any, any, any, any, Partner & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Partner, import("mongoose").Document<unknown, {}, Partner, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Partner & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    name?: import("mongoose").SchemaDefinitionProperty<string, Partner, import("mongoose").Document<unknown, {}, Partner, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Partner & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    cnic?: import("mongoose").SchemaDefinitionProperty<string | undefined, Partner, import("mongoose").Document<unknown, {}, Partner, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Partner & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    phone?: import("mongoose").SchemaDefinitionProperty<string | undefined, Partner, import("mongoose").Document<unknown, {}, Partner, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Partner & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    isActive?: import("mongoose").SchemaDefinitionProperty<boolean, Partner, import("mongoose").Document<unknown, {}, Partner, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Partner & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Partner>;
export type PartnershipDocument = HydratedDocument<Partnership>;
export declare class Partnership {
    partner: Types.ObjectId;
    branch: Types.ObjectId;
    sharePercent: number;
    isActive: boolean;
}
export declare const PartnershipSchema: MongooseSchema<Partnership, import("mongoose").Model<Partnership, any, any, any, any, any, Partnership & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Partnership, import("mongoose").Document<unknown, {}, Partnership, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Partnership & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    partner?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Partnership, import("mongoose").Document<unknown, {}, Partnership, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Partnership & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    branch?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Partnership, import("mongoose").Document<unknown, {}, Partnership, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Partnership & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    sharePercent?: import("mongoose").SchemaDefinitionProperty<number, Partnership, import("mongoose").Document<unknown, {}, Partnership, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Partnership & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    isActive?: import("mongoose").SchemaDefinitionProperty<boolean, Partnership, import("mongoose").Document<unknown, {}, Partnership, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Partnership & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Partnership>;
export declare enum PartnerEntryType {
    Investment = "investment",
    Withdrawal = "withdrawal",
    Expense = "expense",
    Profit = "profit",
    Loss = "loss"
}
export declare const CREDIT_TYPES: PartnerEntryType[];
export type PartnerEntryDocument = HydratedDocument<PartnerEntry>;
export declare class PartnerEntry {
    entryNo: string;
    partner: Types.ObjectId;
    branch: Types.ObjectId;
    type: PartnerEntryType;
    amount: number;
    date: Date;
    description?: string;
    transaction?: Types.ObjectId;
    distribution?: Types.ObjectId;
    createdBy?: Types.ObjectId;
}
export declare const PartnerEntrySchema: MongooseSchema<PartnerEntry, import("mongoose").Model<PartnerEntry, any, any, any, any, any, PartnerEntry & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, PartnerEntry, import("mongoose").Document<unknown, {}, PartnerEntry, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<PartnerEntry & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    entryNo?: import("mongoose").SchemaDefinitionProperty<string, PartnerEntry, import("mongoose").Document<unknown, {}, PartnerEntry, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PartnerEntry & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    partner?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, PartnerEntry, import("mongoose").Document<unknown, {}, PartnerEntry, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PartnerEntry & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    branch?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, PartnerEntry, import("mongoose").Document<unknown, {}, PartnerEntry, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PartnerEntry & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    type?: import("mongoose").SchemaDefinitionProperty<PartnerEntryType, PartnerEntry, import("mongoose").Document<unknown, {}, PartnerEntry, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PartnerEntry & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    amount?: import("mongoose").SchemaDefinitionProperty<number, PartnerEntry, import("mongoose").Document<unknown, {}, PartnerEntry, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PartnerEntry & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    date?: import("mongoose").SchemaDefinitionProperty<Date, PartnerEntry, import("mongoose").Document<unknown, {}, PartnerEntry, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PartnerEntry & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    description?: import("mongoose").SchemaDefinitionProperty<string | undefined, PartnerEntry, import("mongoose").Document<unknown, {}, PartnerEntry, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PartnerEntry & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    transaction?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, PartnerEntry, import("mongoose").Document<unknown, {}, PartnerEntry, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PartnerEntry & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    distribution?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, PartnerEntry, import("mongoose").Document<unknown, {}, PartnerEntry, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PartnerEntry & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    createdBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, PartnerEntry, import("mongoose").Document<unknown, {}, PartnerEntry, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<PartnerEntry & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, PartnerEntry>;
export declare class DistributionShare {
    partner: Types.ObjectId;
    partnerName: string;
    sharePercent: number;
    capital?: number;
    amount: number;
}
export declare enum ShareMode {
    Fixed = "fixed",
    Investment = "investment"
}
export type ProfitDistributionDocument = HydratedDocument<ProfitDistribution>;
export declare class ProfitDistribution {
    distributionNo: string;
    branch: Types.ObjectId;
    fromDate: Date;
    toDate: Date;
    netProfit: number;
    shareMode: ShareMode;
    profitAndLoss?: Record<string, unknown>;
    shares: DistributionShare[];
    note?: string;
    createdBy?: Types.ObjectId;
}
export declare const ProfitDistributionSchema: MongooseSchema<ProfitDistribution, import("mongoose").Model<ProfitDistribution, any, any, any, any, any, ProfitDistribution & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, ProfitDistribution, import("mongoose").Document<unknown, {}, ProfitDistribution, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<ProfitDistribution & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    distributionNo?: import("mongoose").SchemaDefinitionProperty<string, ProfitDistribution, import("mongoose").Document<unknown, {}, ProfitDistribution, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ProfitDistribution & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    branch?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, ProfitDistribution, import("mongoose").Document<unknown, {}, ProfitDistribution, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ProfitDistribution & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    fromDate?: import("mongoose").SchemaDefinitionProperty<Date, ProfitDistribution, import("mongoose").Document<unknown, {}, ProfitDistribution, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ProfitDistribution & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    toDate?: import("mongoose").SchemaDefinitionProperty<Date, ProfitDistribution, import("mongoose").Document<unknown, {}, ProfitDistribution, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ProfitDistribution & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    netProfit?: import("mongoose").SchemaDefinitionProperty<number, ProfitDistribution, import("mongoose").Document<unknown, {}, ProfitDistribution, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ProfitDistribution & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    shareMode?: import("mongoose").SchemaDefinitionProperty<ShareMode, ProfitDistribution, import("mongoose").Document<unknown, {}, ProfitDistribution, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ProfitDistribution & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    profitAndLoss?: import("mongoose").SchemaDefinitionProperty<Record<string, unknown> | undefined, ProfitDistribution, import("mongoose").Document<unknown, {}, ProfitDistribution, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ProfitDistribution & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    shares?: import("mongoose").SchemaDefinitionProperty<DistributionShare[], ProfitDistribution, import("mongoose").Document<unknown, {}, ProfitDistribution, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ProfitDistribution & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    note?: import("mongoose").SchemaDefinitionProperty<string | undefined, ProfitDistribution, import("mongoose").Document<unknown, {}, ProfitDistribution, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ProfitDistribution & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    createdBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, ProfitDistribution, import("mongoose").Document<unknown, {}, ProfitDistribution, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ProfitDistribution & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, ProfitDistribution>;
export type BranchShareSettingDocument = HydratedDocument<BranchShareSetting>;
export declare class BranchShareSetting {
    branch: Types.ObjectId;
    shareMode: ShareMode;
}
export declare const BranchShareSettingSchema: MongooseSchema<BranchShareSetting, import("mongoose").Model<BranchShareSetting, any, any, any, any, any, BranchShareSetting & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, BranchShareSetting, import("mongoose").Document<unknown, {}, BranchShareSetting, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<BranchShareSetting & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    branch?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, BranchShareSetting, import("mongoose").Document<unknown, {}, BranchShareSetting, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BranchShareSetting & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    shareMode?: import("mongoose").SchemaDefinitionProperty<ShareMode, BranchShareSetting, import("mongoose").Document<unknown, {}, BranchShareSetting, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BranchShareSetting & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, BranchShareSetting>;
