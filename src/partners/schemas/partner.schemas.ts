import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';

// ---------- Partner (a person; can be in several branches) ----------

export type PartnerDocument = HydratedDocument<Partner>;

@Schema({ timestamps: true })
export class Partner {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ trim: true })
  cnic?: string;

  @Prop({ trim: true })
  phone?: string;

  @Prop({ default: true })
  isActive: boolean;
}

export const PartnerSchema = SchemaFactory.createForClass(Partner);

// ---------- Partnership: a partner's share in one branch ----------

export type PartnershipDocument = HydratedDocument<Partnership>;

@Schema({ timestamps: true })
export class Partnership {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: Partner.name,
    required: true,
  })
  partner: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Branch',
    required: true,
    index: true,
  })
  branch: Types.ObjectId;

  /** Agreed share of this branch's profit/loss, 0-100 (fixed mode only). */
  @Prop({ min: 0, max: 100, default: 0 })
  sharePercent: number;

  @Prop({ default: true })
  isActive: boolean;
}

export const PartnershipSchema = SchemaFactory.createForClass(Partnership);
PartnershipSchema.index({ partner: 1, branch: 1 }, { unique: true });

// ---------- Entry: one movement in a partner's capital account ----------

export enum PartnerEntryType {
  /** Money put into the business (+). */
  Investment = 'investment',
  /** Money taken out for personal use (−). Not a business expense. */
  Withdrawal = 'withdrawal',
  /** Shop expense paid from the partner's own pocket (+); also booked as an expense. */
  Expense = 'expense',
  /** Share of profit from a distribution (+). */
  Profit = 'profit',
  /** Share of loss from a distribution (−). */
  Loss = 'loss',
}

/** Types that increase the partner's balance; the rest decrease it. */
export const CREDIT_TYPES = [
  PartnerEntryType.Investment,
  PartnerEntryType.Expense,
  PartnerEntryType.Profit,
];

export type PartnerEntryDocument = HydratedDocument<PartnerEntry>;

@Schema({ timestamps: true })
export class PartnerEntry {
  @Prop({ required: true, unique: true })
  entryNo: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: Partner.name,
    required: true,
    index: true,
  })
  partner: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Branch',
    required: true,
    index: true,
  })
  branch: Types.ObjectId;

  @Prop({ type: String, enum: PartnerEntryType, required: true })
  type: PartnerEntryType;

  /** Always positive; the type decides + or −. */
  @Prop({ required: true, min: 0.01 })
  amount: number;

  @Prop({ required: true, index: true })
  date: Date;

  @Prop({ trim: true })
  description?: string;

  /** For "expense" entries: the expense booked in finance. */
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Transaction' })
  transaction?: Types.ObjectId;

  /** For "profit"/"loss" entries: the distribution that created it. */
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'ProfitDistribution' })
  distribution?: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  createdBy?: Types.ObjectId;
}

export const PartnerEntrySchema = SchemaFactory.createForClass(PartnerEntry);

// ---------- Profit distribution for one branch and period ----------

@Schema({ _id: false })
export class DistributionShare {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: Partner.name,
    required: true,
  })
  partner: Types.ObjectId;

  @Prop({ required: true })
  partnerName: string;

  @Prop({ required: true })
  sharePercent: number;

  /** Investment mode: the partner's net capital the % was based on. */
  @Prop()
  capital?: number;

  /** Positive = profit share, negative = loss share. */
  @Prop({ required: true })
  amount: number;
}

export enum ShareMode {
  /** Each partner's agreed sharePercent (must total 100%). */
  Fixed = 'fixed',
  /** In proportion to each partner's net capital put in. */
  Investment = 'investment',
}

export type ProfitDistributionDocument = HydratedDocument<ProfitDistribution>;

@Schema({ timestamps: true })
export class ProfitDistribution {
  @Prop({ required: true, unique: true })
  distributionNo: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Branch',
    required: true,
    index: true,
  })
  branch: Types.ObjectId;

  @Prop({ required: true })
  fromDate: Date;

  @Prop({ required: true })
  toDate: Date;

  /** Net profit (negative = loss) of the branch for the period. */
  @Prop({ required: true })
  netProfit: number;

  /** How the % were decided for this distribution. */
  @Prop({ type: String, enum: ShareMode, default: ShareMode.Fixed })
  shareMode: ShareMode;

  /** The P&L figures used, kept for the record. */
  @Prop({ type: Object })
  profitAndLoss?: Record<string, unknown>;

  @Prop({
    type: [SchemaFactory.createForClass(DistributionShare)],
    default: [],
  })
  shares: DistributionShare[];

  @Prop({ trim: true })
  note?: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  createdBy?: Types.ObjectId;
}

export const ProfitDistributionSchema =
  SchemaFactory.createForClass(ProfitDistribution);

// ---------- Per-branch setting: how profit % are decided ----------

export type BranchShareSettingDocument = HydratedDocument<BranchShareSetting>;

@Schema({ timestamps: true })
export class BranchShareSetting {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Branch',
    required: true,
    unique: true,
  })
  branch: Types.ObjectId;

  @Prop({ type: String, enum: ShareMode, default: ShareMode.Fixed })
  shareMode: ShareMode;
}

export const BranchShareSettingSchema =
  SchemaFactory.createForClass(BranchShareSetting);
