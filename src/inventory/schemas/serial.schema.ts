import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';

export type SerialUnitDocument = HydratedDocument<SerialUnit>;

export enum SerialStatus {
  InStock = 'in_stock',
  Sold = 'sold',
}

/**
 * One physical piece of a serial-tracked product (e.g. a vape device),
 * identified by the serial number printed / barcoded on its box.
 */
@Schema({ timestamps: true })
export class SerialUnit {
  /** Stored upper-cased and trimmed, so scans and typing match. */
  @Prop({ required: true, unique: true, trim: true, uppercase: true })
  serial: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Product',
    required: true,
    index: true,
  })
  product: Types.ObjectId;

  /** Branch it was registered in, or sold from. */
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Branch', index: true })
  branch?: Types.ObjectId;

  @Prop({
    type: String,
    enum: SerialStatus,
    default: SerialStatus.InStock,
    index: true,
  })
  status: SerialStatus;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Sale', index: true })
  sale?: Types.ObjectId | null;

  @Prop({ type: String })
  saleNo?: string | null;

  @Prop({ type: Date })
  soldAt?: Date | null;

  @Prop({ type: String })
  customerName?: string | null;

  @Prop({ type: String })
  customerPhone?: string | null;

  @Prop({ trim: true })
  note?: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  addedBy?: Types.ObjectId;
}

export const SerialUnitSchema = SchemaFactory.createForClass(SerialUnit);
