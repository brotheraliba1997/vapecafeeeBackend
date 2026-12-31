import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';

export type LeaveTypeDocument = HydratedDocument<LeaveType>;
export type LeaveRequestDocument = HydratedDocument<LeaveRequest>;

/** e.g. Casual (10/yr, paid), Sick (8/yr, paid), Unpaid (no limit, unpaid). */
@Schema({ timestamps: true })
export class LeaveType {
  @Prop({ required: true, unique: true, trim: true })
  name: string;

  /** Days allowed per calendar year; null = no limit. */
  @Prop({ type: Number, min: 0, default: null })
  yearlyQuota: number | null;

  /** Unpaid leave days are deducted from salary in payroll. */
  @Prop({ default: true })
  isPaid: boolean;

  @Prop({ default: true })
  isActive: boolean;
}

export const LeaveTypeSchema = SchemaFactory.createForClass(LeaveType);

export enum LeaveStatus {
  Pending = 'pending',
  Approved = 'approved',
  Rejected = 'rejected',
  Cancelled = 'cancelled',
}

@Schema({ timestamps: true })
export class LeaveRequest {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Employee',
    required: true,
    index: true,
  })
  employee: Types.ObjectId;

  /** Copied from the employee, for branch filtering. */
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Branch',
    required: true,
    index: true,
  })
  branch: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: LeaveType.name,
    required: true,
  })
  leaveType: Types.ObjectId;

  @Prop({ required: true })
  fromDate: Date;

  @Prop({ required: true })
  toDate: Date;

  /** Calendar days, both ends included. */
  @Prop({ required: true, min: 1 })
  days: number;

  @Prop({ trim: true })
  reason?: string;

  @Prop({
    type: String,
    enum: LeaveStatus,
    default: LeaveStatus.Pending,
    index: true,
  })
  status: LeaveStatus;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  appliedBy?: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  reviewedBy?: Types.ObjectId;

  @Prop()
  reviewedAt?: Date;

  @Prop({ trim: true })
  reviewNote?: string;
}

export const LeaveRequestSchema = SchemaFactory.createForClass(LeaveRequest);
