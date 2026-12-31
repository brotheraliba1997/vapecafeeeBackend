import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';

export type LoanDocument = HydratedDocument<Loan>;

export enum LoanType {
  /** Repaid in monthly installments from salary. */
  Loan = 'loan',
  /** Salary advance: fully deducted from the next salary. */
  Advance = 'advance',
}

export enum LoanStatus {
  Active = 'active',
  Closed = 'closed',
}

@Schema({ _id: true, timestamps: false })
export class Repayment {
  @Prop({ required: true, min: 0.01 })
  amount: number;

  @Prop({ required: true, default: () => new Date() })
  date: Date;

  /** "payroll" = deducted from a salary slip; "manual" = paid in cash. */
  @Prop({ type: String, enum: ['payroll', 'manual'], required: true })
  source: 'payroll' | 'manual';

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Payslip' })
  payslip?: Types.ObjectId;

  @Prop({ trim: true })
  note?: string;
}

@Schema({ timestamps: true })
export class Loan {
  @Prop({ required: true, unique: true })
  loanNo: string;

  @Prop({ type: String, enum: LoanType, required: true, index: true })
  type: LoanType;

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

  @Prop({ required: true, min: 1 })
  amount: number;

  /** Deducted per payroll month. For advances this equals the amount. */
  @Prop({ required: true, min: 1 })
  installmentAmount: number;

  @Prop({ required: true, min: 0, default: 0 })
  repaid: number;

  @Prop({
    type: String,
    enum: LoanStatus,
    default: LoanStatus.Active,
    index: true,
  })
  status: LoanStatus;

  @Prop({ required: true, default: () => new Date() })
  date: Date;

  @Prop({ trim: true })
  reason?: string;

  @Prop({ type: [SchemaFactory.createForClass(Repayment)], default: [] })
  repayments: Repayment[];

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  createdBy?: Types.ObjectId;
}

export const LoanSchema = SchemaFactory.createForClass(Loan);
LoanSchema.virtual('remaining').get(function (this: Loan) {
  return Math.round((this.amount - this.repaid) * 100) / 100;
});
LoanSchema.set('toJSON', { virtuals: true });
