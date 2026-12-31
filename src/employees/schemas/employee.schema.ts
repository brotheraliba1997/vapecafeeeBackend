import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types, Schema as MongooseSchema } from 'mongoose';

export type EmployeeDocument = HydratedDocument<Employee>;

/** Still working here, or left the company ("no more in this company"). */
export enum EmploymentStatus {
  Active = 'active',
  Resigned = 'resigned',
  Terminated = 'terminated',
}

@Schema({ timestamps: true })
export class Employee {
  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ trim: true })
  phone?: string;

  @Prop({ trim: true })
  cnic?: string;

  @Prop({ trim: true })
  designation?: string;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Branch',
    required: true,
    index: true,
  })
  branch: Types.ObjectId;

  @Prop({ required: true })
  joinDate: Date;

  @Prop({ required: true, min: 0 })
  monthlySalary: number;

  /** Optional login account, so the employee can apply for their own leave. */
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', default: null })
  user?: Types.ObjectId | null;

  /**
   * The employee's ID / enrolment number in the branch's attendance
   * machine (the "User ID" punched in). Unique per branch.
   */
  @Prop({ type: String, trim: true, default: null })
  deviceUserId?: string | null;

  /** Duty timing. Attendance is only tracked for employees with a shift. */
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Shift', default: null })
  shift?: Types.ObjectId | null;

  @Prop({
    type: String,
    enum: EmploymentStatus,
    default: EmploymentStatus.Active,
    index: true,
  })
  employmentStatus: EmploymentStatus;

  /** Last working day, when resigned / terminated. */
  @Prop({ type: Date, default: null })
  leftDate?: Date | null;

  @Prop({ trim: true })
  leftReason?: string;

  @Prop({ default: true })
  isActive: boolean;
}

export const EmployeeSchema = SchemaFactory.createForClass(Employee);
EmployeeSchema.index(
  { branch: 1, deviceUserId: 1 },
  {
    unique: true,
    partialFilterExpression: { deviceUserId: { $type: 'string' } },
  },
);
EmployeeSchema.index(
  { user: 1 },
  { unique: true, partialFilterExpression: { user: { $type: 'objectId' } } },
);
