import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';

// ---------- Shift ----------

/** Duty timing and the late / half-day rules that go with it. */
@Schema({ timestamps: true })
export class Shift {
  @Prop({ required: true, unique: true, trim: true })
  name: string;

  /** "HH:mm", Pakistan time. */
  @Prop({ required: true })
  startTime: string;

  /** "HH:mm"; earlier than startTime means the shift ends after midnight. */
  @Prop({ required: true })
  endTime: string;

  /** Minutes after start that still count as on time. */
  @Prop({ min: 0, default: 15 })
  graceMinutes: number;

  /** Coming this many minutes late (or more) = half day. 0 = off. */
  @Prop({ min: 0, default: 0 })
  halfDayLateMinutes: number;

  /** Working fewer minutes than this = half day. 0 = off. */
  @Prop({ min: 0, default: 0 })
  halfDayWorkMinutes: number;

  /** Every N lates in a month cut one day's salary. 0 = lates never cut. */
  @Prop({ min: 0, default: 0 })
  latesPerDayDeduction: number;

  /** Weekly off days: 0 = Sunday ... 6 = Saturday. */
  @Prop({ type: [Number], default: [] })
  weeklyOffDays: number[];

  @Prop({ default: true })
  isActive: boolean;
}
export type ShiftDocument = HydratedDocument<Shift>;
export const ShiftSchema = SchemaFactory.createForClass(Shift);

// ---------- Holiday ----------

/** Gazetted / company holiday; branch null = every branch. */
@Schema({ timestamps: true })
export class Holiday {
  /** YYYY-MM-DD */
  @Prop({ required: true, index: true })
  date: string;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Branch', default: null })
  branch?: Types.ObjectId | null;
}
export type HolidayDocument = HydratedDocument<Holiday>;
export const HolidaySchema = SchemaFactory.createForClass(Holiday);
HolidaySchema.index({ date: 1, branch: 1 }, { unique: true });

// ---------- Attendance machine ----------

@Schema({ timestamps: true })
export class AttendanceDevice {
  @Prop({ required: true, trim: true })
  name: string;

  /** Serial number shown in the machine's menu (System Info > Device). */
  @Prop({ required: true, unique: true, trim: true })
  serialNumber: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Branch',
    required: true,
    index: true,
  })
  branch: Types.ObjectId;

  /** Machine clock's offset from UTC in minutes (Pakistan = 300). */
  @Prop({ default: 300 })
  utcOffsetMinutes: number;

  @Prop({ default: true })
  isActive: boolean;

  /** Last time the machine contacted the server. */
  @Prop()
  lastSeenAt?: Date;

  /** Last punch time received from it. */
  @Prop()
  lastPunchAt?: Date;
}
export type AttendanceDeviceDocument = HydratedDocument<AttendanceDevice>;
export const AttendanceDeviceSchema =
  SchemaFactory.createForClass(AttendanceDevice);

// ---------- Punch (raw check-in / check-out) ----------

export enum PunchSource {
  Device = 'device',
  Excel = 'excel',
  Manual = 'manual',
}

/** One raw punch. The day's attendance is worked out from these. */
@Schema({ timestamps: true })
export class Punch {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Branch',
    required: true,
    index: true,
  })
  branch: Types.ObjectId;

  /** ID punched on the machine; matched to Employee.deviceUserId. */
  @Prop({ type: String, default: null })
  deviceUserId?: string | null;

  /** Set for manual punches (and filled in when known). */
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Employee', default: null })
  employee?: Types.ObjectId | null;

  @Prop({ required: true, index: true })
  time: Date;

  @Prop({ type: String, enum: PunchSource, required: true })
  source: PunchSource;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'AttendanceDevice' })
  device?: Types.ObjectId;

  /** Machine's check-in/out state code and verify mode (finger/face/card). */
  @Prop()
  state?: string;

  @Prop()
  verifyMode?: string;

  @Prop({ trim: true })
  note?: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  addedBy?: Types.ObjectId;
}
export type PunchDocument = HydratedDocument<Punch>;
export const PunchSchema = SchemaFactory.createForClass(Punch);
// The same punch sent twice (machines re-send) is stored once.
PunchSchema.index(
  { branch: 1, deviceUserId: 1, time: 1 },
  {
    unique: true,
    partialFilterExpression: { deviceUserId: { $type: 'string' } },
  },
);
PunchSchema.index({ employee: 1, time: 1 });

// ---------- Daily attendance ----------

export enum AttendanceStatus {
  Present = 'present',
  Late = 'late',
  HalfDay = 'half_day',
  Absent = 'absent',
  Leave = 'leave',
  Holiday = 'holiday',
  WeeklyOff = 'weekly_off',
}

/** One employee's attendance for one day. */
@Schema({ timestamps: true })
export class Attendance {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Employee',
    required: true,
  })
  employee: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Branch',
    required: true,
    index: true,
  })
  branch: Types.ObjectId;

  /** YYYY-MM-DD (Pakistan) */
  @Prop({ required: true, index: true })
  date: string;

  @Prop({ type: String, enum: AttendanceStatus, required: true, index: true })
  status: AttendanceStatus;

  @Prop({ type: Date, default: null })
  checkIn?: Date | null;

  @Prop({ type: Date, default: null })
  checkOut?: Date | null;

  @Prop({ default: 0 })
  workedMinutes: number;

  @Prop({ default: 0 })
  lateMinutes: number;

  @Prop({ default: 0 })
  earlyLeaveMinutes: number;

  @Prop({ default: 0 })
  overtimeMinutes: number;

  /** Only one punch that day: came but did not punch out. */
  @Prop({ default: false })
  missingCheckOut: boolean;

  /** Came to work on a holiday / weekly off. */
  @Prop({ default: false })
  workedOnOffDay: boolean;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Shift' })
  shift?: Types.ObjectId;

  @Prop()
  leaveTypeName?: string;

  @Prop()
  holidayName?: string;

  /** Set by hand: automatic processing leaves this day alone. */
  @Prop({ default: false })
  isManual: boolean;

  @Prop({ trim: true })
  note?: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  editedBy?: Types.ObjectId;
}
export type AttendanceDocument = HydratedDocument<Attendance>;
export const AttendanceSchema = SchemaFactory.createForClass(Attendance);
AttendanceSchema.index({ employee: 1, date: 1 }, { unique: true });
