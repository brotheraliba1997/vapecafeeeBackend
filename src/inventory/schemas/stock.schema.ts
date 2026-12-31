import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';

export type StockDocument = HydratedDocument<Stock>;

/** How many units of one product one branch has. */
@Schema({ timestamps: true })
export class Stock {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Product', required: true })
  product: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Branch', required: true })
  branch: Types.ObjectId;

  @Prop({ required: true, min: 0, default: 0 })
  quantity: number;
}

export const StockSchema = SchemaFactory.createForClass(Stock);
StockSchema.index({ product: 1, branch: 1 }, { unique: true });
StockSchema.index({ branch: 1 });
