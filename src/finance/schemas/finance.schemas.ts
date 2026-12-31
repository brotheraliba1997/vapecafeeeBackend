import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';

export enum TxnType {
  Expense = 'expense',
  Income = 'income',
}

export enum PaymentMethod {
  Cash = 'cash',
  Bank = 'bank',
  Card = 'card',
  Other = 'other',
}

// ---------- Category (e.g. Rent, Electricity, Tea; income: Scrap sale) ----------

export type FinanceCategoryDocument = HydratedDocument<FinanceCategory>;

@Schema({ timestamps: true })
export class FinanceCategory {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ type: String, enum: TxnType, required: true })
  type: TxnType;

  @Prop({ default: true })
  isActive: boolean;
}

export const FinanceCategorySchema =
  SchemaFactory.createForClass(FinanceCategory);
FinanceCategorySchema.index({ name: 1, type: 1 }, { unique: true });

// ---------- Transaction: one expense or income entry ----------

export enum TxnSource {
  Manual = 'manual',
  Recurring = 'recurring',
  Bill = 'bill',
  /** Paid by a partner from their own pocket (see partners module). */
  Partner = 'partner',
}

export type TransactionDocument = HydratedDocument<Transaction>;

@Schema({ timestamps: true })
export class Transaction {
  @Prop({ required: true, unique: true })
  txnNo: string;

  @Prop({ type: String, enum: TxnType, required: true, index: true })
  type: TxnType;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: FinanceCategory.name,
    required: true,
  })
  category: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Branch',
    required: true,
    index: true,
  })
  branch: Types.ObjectId;

  @Prop({ required: true, min: 0.01 })
  amount: number;

  @Prop({ required: true, index: true })
  date: Date;

  @Prop({ type: String, enum: PaymentMethod, default: PaymentMethod.Cash })
  paymentMethod: PaymentMethod;

  @Prop({ trim: true })
  description?: string;

  /** Receipt / voucher number. */
  @Prop({ trim: true })
  reference?: string;

  @Prop({ type: String, enum: TxnSource, default: TxnSource.Manual })
  source: TxnSource;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'RecurringExpense' })
  recurringExpense?: Types.ObjectId;

  /** Which period a recurring entry is for; with recurringExpense it is unique. */
  @Prop()
  periodDate?: Date;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Bill' })
  bill?: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  createdBy?: Types.ObjectId;
}

export const TransactionSchema = SchemaFactory.createForClass(Transaction);
// Stops a recurring expense from being booked twice for the same period.
TransactionSchema.index(
  { recurringExpense: 1, periodDate: 1 },
  {
    unique: true,
    partialFilterExpression: { recurringExpense: { $type: 'objectId' } },
  },
);

// ---------- Recurring expense (rent every month, etc.) ----------

export enum Frequency {
  Daily = 'daily',
  Weekly = 'weekly',
  Monthly = 'monthly',
  Yearly = 'yearly',
}

export type RecurringExpenseDocument = HydratedDocument<RecurringExpense>;

@Schema({ timestamps: true })
export class RecurringExpense {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: FinanceCategory.name,
    required: true,
  })
  category: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Branch',
    required: true,
    index: true,
  })
  branch: Types.ObjectId;

  @Prop({ required: true, min: 0.01 })
  amount: number;

  @Prop({ type: String, enum: Frequency, required: true })
  frequency: Frequency;

  /** First due date; also fixes the day (e.g. the 1st of each month). */
  @Prop({ required: true })
  startDate: Date;

  /** Optional last date; nothing is booked after it. */
  @Prop()
  endDate?: Date;

  /** Next date an entry will be created. */
  @Prop({ required: true, index: true })
  nextRunDate: Date;

  @Prop()
  lastRunAt?: Date;

  @Prop({ type: String, enum: PaymentMethod, default: PaymentMethod.Cash })
  paymentMethod: PaymentMethod;

  @Prop({ trim: true })
  description?: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  createdBy?: Types.ObjectId;
}

export const RecurringExpenseSchema =
  SchemaFactory.createForClass(RecurringExpense);

// ---------- Bill: the shop's own utility bills ----------

export enum BillType {
  Electricity = 'electricity',
  Gas = 'gas',
  Water = 'water',
  Internet = 'internet',
  Phone = 'phone',
  Rent = 'rent',
  Other = 'other',
}

export enum BillStatus {
  Unpaid = 'unpaid',
  Paid = 'paid',
}

export type BillDocument = HydratedDocument<Bill>;

@Schema({ timestamps: true })
export class Bill {
  @Prop({ required: true, unique: true })
  billNo: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Branch',
    required: true,
    index: true,
  })
  branch: Types.ObjectId;

  @Prop({ type: String, enum: BillType, required: true, index: true })
  billType: BillType;

  /** e.g. LESCO, SNGPL, PTCL */
  @Prop({ trim: true })
  provider?: string;

  /** Consumer / reference / meter number. */
  @Prop({ trim: true })
  accountNumber?: string;

  /** YYYY-MM the bill is for (postpaid). */
  @Prop()
  billingMonth?: string;

  @Prop({ required: true, min: 0.01 })
  amount: number;

  @Prop()
  dueDate?: Date;

  /** Prepaid meter recharge: paid upfront, no due date. */
  @Prop({ default: false })
  isPrepaid: boolean;

  /** Prepaid: units bought (kWh). */
  @Prop({ min: 0 })
  units?: number;

  /** Prepaid: the recharge token received. */
  @Prop({ trim: true })
  token?: string;

  @Prop({
    type: String,
    enum: BillStatus,
    default: BillStatus.Unpaid,
    index: true,
  })
  status: BillStatus;

  @Prop()
  paidDate?: Date;

  @Prop({ type: String, enum: PaymentMethod })
  paymentMethod?: PaymentMethod;

  /** The expense entry created when the bill was paid. */
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: Transaction.name })
  transaction?: Types.ObjectId;

  @Prop({ trim: true })
  note?: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  createdBy?: Types.ObjectId;
}

export const BillSchema = SchemaFactory.createForClass(Bill);
