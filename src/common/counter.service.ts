import { Injectable, Module } from '@nestjs/common';
import {
  InjectModel,
  MongooseModule,
  Prop,
  Schema,
  SchemaFactory,
} from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Schema({ versionKey: false })
export class Counter {
  @Prop({ required: true })
  _id: string;

  @Prop({ required: true, default: 0 })
  seq: number;
}

const CounterSchema = SchemaFactory.createForClass(Counter);

/** Atomic sequential numbers, e.g. SAL-000001, PUR-000001. */
@Injectable()
export class CounterService {
  constructor(
    @InjectModel(Counter.name) private readonly counterModel: Model<Counter>,
  ) {}

  async next(prefix: string): Promise<string> {
    const doc = await this.counterModel
      .findOneAndUpdate(
        { _id: prefix },
        { $inc: { seq: 1 } },
        { new: true, upsert: true },
      )
      .exec();
    return `${prefix}-${String(doc.seq).padStart(6, '0')}`;
  }
}

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Counter.name, schema: CounterSchema }]),
  ],
  providers: [CounterService],
  exports: [CounterService],
})
export class CounterModule {}
