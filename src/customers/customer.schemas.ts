import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type CustomerDocument = HydratedDocument<Customer>;

@Schema({ timestamps: true })
export class Customer {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ trim: true, index: true })
  phone?: string;

  @Prop({ trim: true })
  cnic?: string;

  /** Customer's NTN, sent to FBR as BuyerNTN when present. */
  @Prop({ trim: true })
  ntn?: string;

  @Prop({ trim: true })
  address?: string;

  /** Max udhaar outstanding allowed; null = no limit. */
  @Prop({ type: Number, min: 0, default: null })
  creditLimit: number | null;

  @Prop({ trim: true })
  note?: string;

  @Prop({ default: true })
  isActive: boolean;
}

export const CustomerSchema = SchemaFactory.createForClass(Customer);

/** Money received from a customer against their udhaar. */
export type CustomerPaymentDocument = HydratedDocument<CustomerPayment>;

@Schema({ timestamps: true })
export class CustomerPayment {
  @Prop({ required: true, unique: true })
  receiptNo: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: Customer.name,
    required: true,
    index: true,
  })
  customer: Types.ObjectId;

  /** Branch that received the money (for the cash drawer). */
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Branch',
    required: true,
    index: true,
  })
  branch: Types.ObjectId;

  @Prop({ required: true, min: 0.01 })
  amount: number;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'PaymentMethod',
    required: true,
  })
  paymentMethod: Types.ObjectId;

  @Prop({ required: true })
  paymentMethodName: string;

  /** cash / card / ... (copied from the method, for reports) */
  @Prop({ required: true })
  paymentKind: string;

  @Prop({ trim: true })
  reference?: string;

  @Prop({ required: true, index: true })
  date: Date;

  @Prop({ trim: true })
  note?: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  createdBy?: Types.ObjectId;
}

export const CustomerPaymentSchema =
  SchemaFactory.createForClass(CustomerPayment);
