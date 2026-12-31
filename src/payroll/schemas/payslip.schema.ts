import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';

export type PayslipDocument = HydratedDocument<Payslip>;

export enum PayslipStatus {
  Draft = 'draft',
  Paid = 'paid',
}

@Schema({ _id: false })
export class LoanDeduction {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Loan', required: true })
  loan: Types.ObjectId;

  @Prop({ required: true })
  loanNo: string;

  /** "loan" or "advance" */
  @Prop({ required: true })
  type: string;

  @Prop({ required: true, min: 0 })
  amount: number;
}

/** One employee's salary for one month. */
@Schema({ timestamps: true })
export class Payslip {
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

  /** YYYY-MM */
  @Prop({ required: true, index: true })
  month: string;

  @Prop({ required: true, min: 0 })
  basicSalary: number;

  @Prop({ min: 0, default: 0 })
  allowance: number;

  @Prop({ min: 0, default: 0 })
  bonus: number;

  /** basic + allowance + bonus */
  @Prop({ required: true, min: 0 })
  grossSalary: number;

  @Prop({ min: 0, default: 0 })
  unpaidLeaveDays: number;

  /** unpaidLeaveDays * (basic / days in month) */
  @Prop({ min: 0, default: 0 })
  leaveDeduction: number;

  /** From attendance (only for employees with a shift). */
  @Prop({ min: 0, default: 0 })
  absentDays: number;

  @Prop({ min: 0, default: 0 })
  halfDays: number;

  @Prop({ min: 0, default: 0 })
  lateCount: number;

  /** Days cut for lates (every N lates = 1 day, N set on the shift). */
  @Prop({ min: 0, default: 0 })
  lateDeductionDays: number;

  /** (absent + half days / 2 + late days) * (basic / days in month) */
  @Prop({ min: 0, default: 0 })
  attendanceDeduction: number;

  /** Days of the month after the employee left the company. */
  @Prop({ min: 0, default: 0 })
  daysNotEmployed: number;

  @Prop({ min: 0, default: 0 })
  notEmployedDeduction: number;

  @Prop({ min: 0, default: 0 })
  otherDeduction: number;

  @Prop({ type: [SchemaFactory.createForClass(LoanDeduction)], default: [] })
  loanDeductions: LoanDeduction[];

  @Prop({ min: 0, default: 0 })
  loanDeductionTotal: number;

  @Prop({ required: true, min: 0 })
  netSalary: number;

  @Prop({
    type: String,
    enum: PayslipStatus,
    default: PayslipStatus.Draft,
    index: true,
  })
  status: PayslipStatus;

  @Prop()
  paidAt?: Date;

  @Prop({ trim: true })
  note?: string;
}

export const PayslipSchema = SchemaFactory.createForClass(Payslip);
PayslipSchema.index({ employee: 1, month: 1 }, { unique: true });
