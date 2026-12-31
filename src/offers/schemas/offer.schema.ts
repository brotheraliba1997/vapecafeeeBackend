import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';

export type OfferDocument = HydratedDocument<Offer>;

/** Where the discount applies. */
export enum OfferScope {
  /** Specific products, per unit. */
  Product = 'product',
  /** Every product in the listed categories, per unit. */
  Category = 'category',
  /** The whole bill, once it reaches minBillAmount. */
  Bill = 'bill',
}

export enum DiscountType {
  Percentage = 'percentage',
  Fixed = 'fixed',
}

@Schema({ timestamps: true })
export class Offer {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ trim: true })
  description?: string;

  @Prop({ type: String, enum: OfferScope, required: true })
  scope: OfferScope;

  @Prop({ type: String, enum: DiscountType, required: true })
  discountType: DiscountType;

  /** Percent (0-100) or a fixed amount: per unit for product/category, per bill for bill. */
  @Prop({ required: true, min: 0 })
  value: number;

  @Prop({
    type: [{ type: MongooseSchema.Types.ObjectId, ref: 'Product' }],
    default: [],
  })
  products: Types.ObjectId[];

  @Prop({
    type: [{ type: MongooseSchema.Types.ObjectId, ref: 'Category' }],
    default: [],
  })
  categories: Types.ObjectId[];

  /** Bill offers only: the bill must be at least this much. */
  @Prop({ min: 0, default: 0 })
  minBillAmount: number;

  /** Optional cap on the discount a percentage offer can give (per line or per bill). */
  @Prop({ min: 0 })
  maxDiscount?: number;

  @Prop()
  startDate?: Date;

  @Prop()
  endDate?: Date;

  @Prop({ default: true })
  isActive: boolean;
}

export const OfferSchema = SchemaFactory.createForClass(Offer);
