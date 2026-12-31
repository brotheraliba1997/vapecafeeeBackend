import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types, Schema as MongooseSchema } from 'mongoose';
import { Product } from '../../inventory/schemas/product.schema';

/** One product line on a sale or purchase. Name/SKU are snapshotted. */
@Schema({ _id: false })
export class LineItem {
  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: Product.name,
    required: true,
  })
  product: Types.ObjectId;

  @Prop({ required: true })
  productName: string;

  @Prop({ required: true })
  sku: string;

  @Prop({ required: true, min: 1 })
  quantity: number;

  @Prop({ required: true, min: 0 })
  unitPrice: number;

  /** Product cost price at the time (used for profit / cost of goods sold). */
  @Prop({ min: 0, default: 0 })
  costPrice: number;

  /** FBR PCT code at the time of sale. */
  @Prop()
  pctCode?: string;

  /** Tax % at the time of sale (included in the price). */
  @Prop()
  taxRate?: number;

  /** Offer discount on this line (sales only). */
  @Prop({ min: 0, default: 0 })
  discount: number;

  /** Name of the offer that gave the discount, if any. */
  @Prop()
  offerName?: string;

  /** Serial numbers of the pieces sold (serial-tracked products only). */
  @Prop({ type: [String], default: undefined })
  serials?: string[];

  /** quantity * unitPrice - discount */
  @Prop({ required: true, min: 0 })
  lineTotal: number;
}

export const LineItemSchema = SchemaFactory.createForClass(LineItem);
