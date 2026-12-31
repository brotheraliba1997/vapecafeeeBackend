import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';
export declare class Shift {
    name: string;
    startTime: string;
    endTime: string;
    graceMinutes: number;
    halfDayLateMinutes: number;
    halfDayWorkMinutes: number;
    latesPerDayDeduction: number;
    weeklyOffDays: number[];
    isActive: boolean;
}
export type ShiftDocument = HydratedDocument<Shift>;
export declare const ShiftSchema: MongooseSchema<Shift, import("mongoose").Model<Shift, any, any, any, any, any, Shift & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Shift, import("mongoose").Document<unknown, {}, Shift, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Shift & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    name?: import("mongoose").SchemaDefinitionProperty<string, Shift, import("mongoose").Document<unknown, {}, Shift, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Shift & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    startTime?: import("mongoose").SchemaDefinitionProperty<string, Shift, import("mongoose").Document<unknown, {}, Shift, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Shift & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    endTime?: import("mongoose").SchemaDefinitionProperty<string, Shift, import("mongoose").Document<unknown, {}, Shift, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Shift & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    graceMinutes?: import("mongoose").SchemaDefinitionProperty<number, Shift, import("mongoose").Document<unknown, {}, Shift, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Shift & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    halfDayLateMinutes?: import("mongoose").SchemaDefinitionProperty<number, Shift, import("mongoose").Document<unknown, {}, Shift, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Shift & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    halfDayWorkMinutes?: import("mongoose").SchemaDefinitionProperty<number, Shift, import("mongoose").Document<unknown, {}, Shift, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Shift & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    latesPerDayDeduction?: import("mongoose").SchemaDefinitionProperty<number, Shift, import("mongoose").Document<unknown, {}, Shift, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Shift & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    weeklyOffDays?: import("mongoose").SchemaDefinitionProperty<number[], Shift, import("mongoose").Document<unknown, {}, Shift, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Shift & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    isActive?: import("mongoose").SchemaDefinitionProperty<boolean, Shift, import("mongoose").Document<unknown, {}, Shift, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Shift & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Shift>;
export declare class Holiday {
    date: string;
    name: string;
    branch?: Types.ObjectId | null;
}
export type HolidayDocument = HydratedDocument<Holiday>;
export declare const HolidaySchema: MongooseSchema<Holiday, import("mongoose").Model<Holiday, any, any, any, any, any, Holiday & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Holiday, import("mongoose").Document<unknown, {}, Holiday, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Holiday & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    date?: import("mongoose").SchemaDefinitionProperty<string, Holiday, import("mongoose").Document<unknown, {}, Holiday, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Holiday & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    name?: import("mongoose").SchemaDefinitionProperty<string, Holiday, import("mongoose").Document<unknown, {}, Holiday, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Holiday & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    branch?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | null | undefined, Holiday, import("mongoose").Document<unknown, {}, Holiday, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Holiday & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Holiday>;
export declare class AttendanceDevice {
    name: string;
    serialNumber: string;
    branch: Types.ObjectId;
    utcOffsetMinutes: number;
    isActive: boolean;
    lastSeenAt?: Date;
    lastPunchAt?: Date;
}
export type AttendanceDeviceDocument = HydratedDocument<AttendanceDevice>;
export declare const AttendanceDeviceSchema: MongooseSchema<AttendanceDevice, import("mongoose").Model<AttendanceDevice, any, any, any, any, any, AttendanceDevice & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, AttendanceDevice, import("mongoose").Document<unknown, {}, AttendanceDevice, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<AttendanceDevice & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    name?: import("mongoose").SchemaDefinitionProperty<string, AttendanceDevice, import("mongoose").Document<unknown, {}, AttendanceDevice, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AttendanceDevice & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    serialNumber?: import("mongoose").SchemaDefinitionProperty<string, AttendanceDevice, import("mongoose").Document<unknown, {}, AttendanceDevice, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AttendanceDevice & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    branch?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, AttendanceDevice, import("mongoose").Document<unknown, {}, AttendanceDevice, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AttendanceDevice & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    utcOffsetMinutes?: import("mongoose").SchemaDefinitionProperty<number, AttendanceDevice, import("mongoose").Document<unknown, {}, AttendanceDevice, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AttendanceDevice & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    isActive?: import("mongoose").SchemaDefinitionProperty<boolean, AttendanceDevice, import("mongoose").Document<unknown, {}, AttendanceDevice, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AttendanceDevice & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    lastSeenAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, AttendanceDevice, import("mongoose").Document<unknown, {}, AttendanceDevice, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AttendanceDevice & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    lastPunchAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, AttendanceDevice, import("mongoose").Document<unknown, {}, AttendanceDevice, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AttendanceDevice & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, AttendanceDevice>;
export declare enum PunchSource {
    Device = "device",
    Excel = "excel",
    Manual = "manual"
}
export declare class Punch {
    branch: Types.ObjectId;
    deviceUserId?: string | null;
    employee?: Types.ObjectId | null;
    time: Date;
    source: PunchSource;
    device?: Types.ObjectId;
    state?: string;
    verifyMode?: string;
    note?: string;
    addedBy?: Types.ObjectId;
}
export type PunchDocument = HydratedDocument<Punch>;
export declare const PunchSchema: MongooseSchema<Punch, import("mongoose").Model<Punch, any, any, any, any, any, Punch & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Punch, import("mongoose").Document<unknown, {}, Punch, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Punch & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    branch?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Punch, import("mongoose").Document<unknown, {}, Punch, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Punch & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    deviceUserId?: import("mongoose").SchemaDefinitionProperty<string | null | undefined, Punch, import("mongoose").Document<unknown, {}, Punch, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Punch & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    employee?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | null | undefined, Punch, import("mongoose").Document<unknown, {}, Punch, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Punch & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    time?: import("mongoose").SchemaDefinitionProperty<Date, Punch, import("mongoose").Document<unknown, {}, Punch, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Punch & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    source?: import("mongoose").SchemaDefinitionProperty<PunchSource, Punch, import("mongoose").Document<unknown, {}, Punch, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Punch & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    device?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, Punch, import("mongoose").Document<unknown, {}, Punch, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Punch & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    state?: import("mongoose").SchemaDefinitionProperty<string | undefined, Punch, import("mongoose").Document<unknown, {}, Punch, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Punch & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    verifyMode?: import("mongoose").SchemaDefinitionProperty<string | undefined, Punch, import("mongoose").Document<unknown, {}, Punch, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Punch & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    note?: import("mongoose").SchemaDefinitionProperty<string | undefined, Punch, import("mongoose").Document<unknown, {}, Punch, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Punch & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    addedBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, Punch, import("mongoose").Document<unknown, {}, Punch, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Punch & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Punch>;
export declare enum AttendanceStatus {
    Present = "present",
    Late = "late",
    HalfDay = "half_day",
    Absent = "absent",
    Leave = "leave",
    Holiday = "holiday",
    WeeklyOff = "weekly_off"
}
export declare class Attendance {
    employee: Types.ObjectId;
    branch: Types.ObjectId;
    date: string;
    status: AttendanceStatus;
    checkIn?: Date | null;
    checkOut?: Date | null;
    workedMinutes: number;
    lateMinutes: number;
    earlyLeaveMinutes: number;
    overtimeMinutes: number;
    missingCheckOut: boolean;
    workedOnOffDay: boolean;
    shift?: Types.ObjectId;
    leaveTypeName?: string;
    holidayName?: string;
    isManual: boolean;
    note?: string;
    editedBy?: Types.ObjectId;
}
export type AttendanceDocument = HydratedDocument<Attendance>;
export declare const AttendanceSchema: MongooseSchema<Attendance, import("mongoose").Model<Attendance, any, any, any, any, any, Attendance & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Attendance, import("mongoose").Document<unknown, {}, Attendance, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Attendance & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    employee?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Attendance, import("mongoose").Document<unknown, {}, Attendance, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Attendance & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    branch?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Attendance, import("mongoose").Document<unknown, {}, Attendance, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Attendance & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    date?: import("mongoose").SchemaDefinitionProperty<string, Attendance, import("mongoose").Document<unknown, {}, Attendance, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Attendance & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<AttendanceStatus, Attendance, import("mongoose").Document<unknown, {}, Attendance, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Attendance & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    checkIn?: import("mongoose").SchemaDefinitionProperty<Date | null | undefined, Attendance, import("mongoose").Document<unknown, {}, Attendance, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Attendance & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    checkOut?: import("mongoose").SchemaDefinitionProperty<Date | null | undefined, Attendance, import("mongoose").Document<unknown, {}, Attendance, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Attendance & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    workedMinutes?: import("mongoose").SchemaDefinitionProperty<number, Attendance, import("mongoose").Document<unknown, {}, Attendance, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Attendance & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    lateMinutes?: import("mongoose").SchemaDefinitionProperty<number, Attendance, import("mongoose").Document<unknown, {}, Attendance, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Attendance & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    earlyLeaveMinutes?: import("mongoose").SchemaDefinitionProperty<number, Attendance, import("mongoose").Document<unknown, {}, Attendance, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Attendance & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    overtimeMinutes?: import("mongoose").SchemaDefinitionProperty<number, Attendance, import("mongoose").Document<unknown, {}, Attendance, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Attendance & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    missingCheckOut?: import("mongoose").SchemaDefinitionProperty<boolean, Attendance, import("mongoose").Document<unknown, {}, Attendance, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Attendance & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    workedOnOffDay?: import("mongoose").SchemaDefinitionProperty<boolean, Attendance, import("mongoose").Document<unknown, {}, Attendance, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Attendance & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    shift?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, Attendance, import("mongoose").Document<unknown, {}, Attendance, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Attendance & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    leaveTypeName?: import("mongoose").SchemaDefinitionProperty<string | undefined, Attendance, import("mongoose").Document<unknown, {}, Attendance, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Attendance & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    holidayName?: import("mongoose").SchemaDefinitionProperty<string | undefined, Attendance, import("mongoose").Document<unknown, {}, Attendance, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Attendance & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    isManual?: import("mongoose").SchemaDefinitionProperty<boolean, Attendance, import("mongoose").Document<unknown, {}, Attendance, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Attendance & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    note?: import("mongoose").SchemaDefinitionProperty<string | undefined, Attendance, import("mongoose").Document<unknown, {}, Attendance, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Attendance & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    editedBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, Attendance, import("mongoose").Document<unknown, {}, Attendance, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Attendance & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Attendance>;
