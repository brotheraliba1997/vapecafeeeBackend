import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';

export type ProductDocument = HydratedDocument<Product>;

@Schema({ timestamps: true })
export class Product {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ required: true, unique: true, trim: true, uppercase: true })
  sku: string;

  /**
   * Manufacturer barcode / QR number printed on the box, read by the
   * scanner at the POS. Optional; unique when set.
   */
  @Prop({ type: String, trim: true })
  barcode?: string | null;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Category', index: true })
  category?: Types.ObjectId;

  @Prop({ trim: true })
  brand?: string;

  /** FBR PCT (HS) code, e.g. 8543.4000. Falls back to FBR_DEFAULT_PCT_CODE. */
  @Prop({ trim: true })
  pctCode?: string;

  /** Sales tax % included in the sale price. Falls back to FBR_DEFAULT_TAX_RATE. */
  @Prop({ min: 0, max: 100 })
  taxRate?: number;

  @Prop({ required: true, min: 0 })
  costPrice: number;

  @Prop({ required: true, min: 0 })
  salePrice: number;

  /**
   * Stock at or below this level (in a branch) is reported as low stock.
   * Quantities live per branch in the Stock collection.
   */
  @Prop({ min: 0, default: 5 })
  reorderLevel: number;

  /**
   * Each piece has its own serial number (e.g. devices). When true, a sale
   * must scan one registered serial per unit. Turned on automatically when
   * serials are registered for the product.
   */
  @Prop({ default: false })
  trackSerial: boolean;

  @Prop({ default: true })
  isActive: boolean;
}

export const ProductSchema = SchemaFactory.createForClass(Product);
ProductSchema.index({ name: 'text', sku: 'text', brand: 'text' });
// Unique only among products that have a barcode (null / missing allowed many times).
ProductSchema.index(
  { barcode: 1 },
  { unique: true, partialFilterExpression: { barcode: { $type: 'string' } } },
);
