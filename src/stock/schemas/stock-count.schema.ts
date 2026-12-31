import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';

export type StockCountDocument = HydratedDocument<StockCount>;

@Schema({ _id: false })
export class CountItem {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Product', required: true })
  product: Types.ObjectId;

  @Prop({ required: true })
  productName: string;

  @Prop({ required: true })
  sku: string;

  /** What the system said before the count. */
  @Prop({ required: true })
  systemQty: number;

  /** What was physically counted. */
  @Prop({ required: true, min: 0 })
  countedQty: number;

  /** countedQty - systemQty. Negative = shortage, positive = excess. */
  @Prop({ required: true })
  difference: number;

  @Prop({ required: true, min: 0 })
  costPrice: number;

  /** difference * costPrice (negative = loss). */
  @Prop({ required: true })
  valueDifference: number;
}

/**
 * A physical stock count. Saving it sets the branch's stock to the counted
 * quantities and keeps the shortages/excess on record.
 */
@Schema({ timestamps: true })
export class StockCount {
  @Prop({ required: true, unique: true })
  countNo: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Branch',
    required: true,
    index: true,
  })
  branch: Types.ObjectId;

  @Prop({ type: [SchemaFactory.createForClass(CountItem)], required: true })
  items: CountItem[];

  /** Units missing across all lines (positive number). */
  @Prop({ required: true, min: 0 })
  shortageUnits: number;

  /** Cost value of the missing units (positive number). */
  @Prop({ required: true, min: 0 })
  shortageValue: number;

  @Prop({ required: true, min: 0 })
  excessUnits: number;

  @Prop({ required: true, default: () => new Date() })
  date: Date;

  @Prop({ trim: true })
  note?: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  createdBy?: Types.ObjectId;
}

export const StockCountSchema = SchemaFactory.createForClass(StockCount);
StockCountSchema.index({ date: -1 });
