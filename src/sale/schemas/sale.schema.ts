import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';
import {
  LineItem,
  LineItemSchema,
} from '../../common/schemas/line-item.schema';

export type SaleDocument = HydratedDocument<Sale>;

export enum FbrStatus {
  /** FBR not enabled for this branch when the sale was made. */
  NotRequired = 'not_required',
  Pending = 'pending',
  Success = 'success',
  Failed = 'failed',
}

/** FBR POS reporting state of a sale (and of its credit note if voided). */
@Schema({ _id: false })
export class FbrInfo {
  @Prop({ type: String, enum: FbrStatus, default: FbrStatus.NotRequired })
  status: FbrStatus;

  /** POS ID the invoice was (or will be) reported under. */
  @Prop()
  posId?: number;

  /** Our unique invoice number sent as USIN (= saleNo). */
  @Prop()
  usin?: string;

  /** Fiscal invoice number returned by FBR; printed with a QR code. */
  @Prop({ index: true })
  invoiceNumber?: string;

  @Prop()
  code?: string;

  @Prop()
  response?: string;

  @Prop({ default: 0 })
  attempts: number;

  @Prop()
  lastAttemptAt?: Date;

  @Prop()
  reportedAt?: Date;

  /** Exact JSON sent, kept for audits and support with FBR. */
  @Prop({ type: Object })
  payload?: Record<string, unknown>;
}

@Schema({ timestamps: true })
export class Sale {
  @Prop({ required: true, unique: true })
  saleNo: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Branch',
    required: true,
    index: true,
  })
  branch: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  createdBy?: Types.ObjectId;

  /** Registered customer (required for udhaar/credit sales). */
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Customer', index: true })
  customer?: Types.ObjectId;

  @Prop({ trim: true, default: 'Walk-in' })
  customerName: string;

  @Prop({ trim: true })
  customerPhone?: string;

  @Prop({ type: [LineItemSchema], required: true })
  items: LineItem[];

  @Prop({ required: true, min: 0 })
  subtotal: number;

  /** Sum of product/category offer discounts on the lines. */
  @Prop({ min: 0, default: 0 })
  itemDiscount: number;

  /** Discount from a bill-total offer. */
  @Prop({ min: 0, default: 0 })
  billDiscount: number;

  @Prop()
  billOfferName?: string;

  /** Extra manual discount given at the counter. */
  @Prop({ min: 0, default: 0 })
  discount: number;

  /** FBR POS service fee added to the bill (0 when FBR is off). */
  @Prop({ min: 0, default: 0 })
  fbrServiceFee: number;

  @Prop({ required: true, min: 0 })
  total: number;

  /** Sales tax included in `total` (prices are tax-inclusive). */
  @Prop({ min: 0, default: 0 })
  taxIncluded: number;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'PaymentMethod' })
  paymentMethod?: Types.ObjectId;

  @Prop()
  paymentMethodName?: string;

  /** cash / card / bank / wallet / cheque / credit / other */
  @Prop({ index: true })
  paymentKind?: string;

  /** Card approval code, wallet transaction id, cheque no. */
  @Prop({ trim: true })
  paymentReference?: string;

  /** Cash given by the customer (cash sales), to show change. */
  @Prop({ min: 0 })
  amountTendered?: number;

  @Prop({ min: 0 })
  changeDue?: number;

  @Prop({ required: true, default: () => new Date() })
  date: Date;

  @Prop({ trim: true })
  note?: string;

  @Prop({ type: SchemaFactory.createForClass(FbrInfo), default: () => ({}) })
  fbr: FbrInfo;

  /** Set when a voided sale was reported to FBR as a credit note. */
  @Prop({ type: SchemaFactory.createForClass(FbrInfo) })
  fbrCredit?: FbrInfo;

  /** Voided sales are kept (FBR already has them) but excluded from totals. */
  @Prop({ default: false, index: true })
  isVoid: boolean;

  @Prop()
  voidedAt?: Date;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  voidedBy?: Types.ObjectId;

  @Prop({ trim: true })
  voidReason?: string;
}

export const SaleSchema = SchemaFactory.createForClass(Sale);
SaleSchema.index({ date: -1 });
SaleSchema.index({ 'fbr.status': 1 });
