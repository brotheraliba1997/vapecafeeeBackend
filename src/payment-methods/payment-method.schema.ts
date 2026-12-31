import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type PaymentMethodDocument = HydratedDocument<PaymentMethod>;

/** What kind of money a method is; drives cash-drawer and credit logic. */
export enum PaymentKind {
  Cash = 'cash',
  Card = 'card',
  Bank = 'bank',
  /** Mobile wallets: JazzCash, EasyPaisa, etc. */
  Wallet = 'wallet',
  Cheque = 'cheque',
  /** Udhaar: the customer pays later; needs a customer on the sale. */
  Credit = 'credit',
  Other = 'other',
}

/**
 * FBR POS "PaymentMode" codes (from the IMS spec):
 * 1 Cash, 2 Card, 3 Gift Voucher, 4 Loyalty Card, 5 Mixed, 6 Cheque.
 */
export const FBR_MODE_FOR_KIND: Record<PaymentKind, number> = {
  [PaymentKind.Cash]: 1,
  [PaymentKind.Card]: 2,
  [PaymentKind.Bank]: 2,
  [PaymentKind.Wallet]: 2,
  [PaymentKind.Cheque]: 6,
  [PaymentKind.Credit]: 1,
  [PaymentKind.Other]: 1,
};

@Schema({ timestamps: true })
export class PaymentMethod {
  @Prop({ required: true, unique: true, trim: true })
  name: string;

  @Prop({ type: String, enum: PaymentKind, required: true })
  kind: PaymentKind;

  /** Code sent to FBR as PaymentMode. Defaults from `kind`; change if FBR says so. */
  @Prop({ required: true, min: 1, max: 6 })
  fbrPaymentMode: number;

  /** Ask the cashier for a reference (card approval code, wallet transaction id). */
  @Prop({ default: false })
  requiresReference: boolean;

  /** e.g. bank account / wallet number shown to customers. */
  @Prop({ trim: true })
  accountDetails?: string;

  @Prop({ default: 0 })
  sortOrder: number;

  @Prop({ default: true })
  isActive: boolean;
}

export const PaymentMethodSchema = SchemaFactory.createForClass(PaymentMethod);
