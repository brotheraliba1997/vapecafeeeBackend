import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';

export type StockTransferDocument = HydratedDocument<StockTransfer>;

@Schema({ _id: false })
export class TransferItem {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Product', required: true })
  product: Types.ObjectId;

  @Prop({ required: true })
  productName: string;

  @Prop({ required: true })
  sku: string;

  @Prop({ required: true, min: 1 })
  quantity: number;
}

/** Stock moved from one branch to another. */
@Schema({ timestamps: true })
export class StockTransfer {
  @Prop({ required: true, unique: true })
  transferNo: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Branch',
    required: true,
    index: true,
  })
  fromBranch: Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Branch',
    required: true,
    index: true,
  })
  toBranch: Types.ObjectId;

  @Prop({ type: [SchemaFactory.createForClass(TransferItem)], required: true })
  items: TransferItem[];

  @Prop({ required: true, default: () => new Date() })
  date: Date;

  @Prop({ trim: true })
  note?: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  createdBy?: Types.ObjectId;
}

export const StockTransferSchema = SchemaFactory.createForClass(StockTransfer);
