import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type BranchDocument = HydratedDocument<Branch>;

@Schema({ timestamps: true })
export class Branch {
  @Prop({ required: true, unique: true, trim: true })
  name: string;

  /** Short code, e.g. LHR-1. */
  @Prop({ required: true, unique: true, trim: true, uppercase: true })
  code: string;

  @Prop({ trim: true })
  address?: string;

  @Prop({ trim: true })
  phone?: string;

  @Prop({ default: true })
  isActive: boolean;

  /** Report this branch's sales to FBR (POS integration). */
  @Prop({ default: false })
  fbrEnabled: boolean;

  /** POS ID FBR issued for this outlet's POS. */
  @Prop()
  fbrPosId?: number;

  /** Bearer token for the FBR cloud API; never returned by the API. */
  @Prop({ select: false })
  fbrToken?: string;
}

export const BranchSchema = SchemaFactory.createForClass(Branch);
