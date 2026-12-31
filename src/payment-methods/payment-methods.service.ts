import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PartialType } from '@nestjs/mapped-types';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import {
  FBR_MODE_FOR_KIND,
  PaymentKind,
  PaymentMethod,
  PaymentMethodDocument,
} from './payment-method.schema';

export class CreatePaymentMethodDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEnum(PaymentKind)
  kind: PaymentKind;

  /** Defaults from kind (cash 1, card/bank/wallet 2, cheque 6). */
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(6)
  fbrPaymentMode?: number;

  @IsOptional()
  @IsBoolean()
  requiresReference?: boolean;

  @IsOptional()
  @IsString()
  accountDetails?: string;

  @IsOptional()
  @IsInt()
  sortOrder?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdatePaymentMethodDto extends PartialType(
  CreatePaymentMethodDto,
) {}

const DEFAULTS: Omit<CreatePaymentMethodDto, 'fbrPaymentMode'>[] = [
  { name: 'Cash', kind: PaymentKind.Cash, sortOrder: 1 },
  {
    name: 'Card',
    kind: PaymentKind.Card,
    requiresReference: true,
    sortOrder: 2,
  },
  {
    name: 'Bank Transfer',
    kind: PaymentKind.Bank,
    requiresReference: true,
    sortOrder: 3,
  },
  {
    name: 'JazzCash',
    kind: PaymentKind.Wallet,
    requiresReference: true,
    sortOrder: 4,
  },
  {
    name: 'EasyPaisa',
    kind: PaymentKind.Wallet,
    requiresReference: true,
    sortOrder: 5,
  },
  { name: 'Udhaar (Credit)', kind: PaymentKind.Credit, sortOrder: 6 },
];

@Injectable()
export class PaymentMethodsService implements OnModuleInit {
  constructor(
    @InjectModel(PaymentMethod.name)
    private readonly model: Model<PaymentMethod>,
  ) {}

  async onModuleInit() {
    if ((await this.model.estimatedDocumentCount()) > 0) return;
    await this.model.insertMany(
      DEFAULTS.map((d) => ({
        ...d,
        fbrPaymentMode: FBR_MODE_FOR_KIND[d.kind],
      })),
    );
  }

  async create(dto: CreatePaymentMethodDto) {
    try {
      return await this.model.create({
        ...dto,
        fbrPaymentMode: dto.fbrPaymentMode ?? FBR_MODE_FOR_KIND[dto.kind],
      });
    } catch (err) {
      throw mapDuplicate(err);
    }
  }

  /** ?active=true for the cashier's dropdown. */
  findAll(active?: string) {
    const filter = active === 'true' ? { isActive: true } : {};
    return this.model.find(filter).sort({ sortOrder: 1, name: 1 }).exec();
  }

  async findOne(id: string): Promise<PaymentMethodDocument> {
    const m = await this.model.findById(id).exec();
    if (!m) throw new NotFoundException(`Payment method ${id} not found`);
    return m;
  }

  /** For a new sale: must exist and be active. Omitted id = the Cash method. */
  async resolveForSale(id?: string): Promise<PaymentMethodDocument> {
    const m = id
      ? await this.model.findById(id).exec()
      : await this.model
          .findOne({ kind: PaymentKind.Cash, isActive: true })
          .sort({ sortOrder: 1 })
          .exec();
    if (!m) throw new NotFoundException('Payment method not found');
    if (!m.isActive) {
      throw new BadRequestException(`Payment method "${m.name}" is inactive`);
    }
    return m;
  }

  async update(id: string, dto: UpdatePaymentMethodDto) {
    try {
      const m = await this.model
        .findByIdAndUpdate(id, dto, { new: true, runValidators: true })
        .exec();
      if (!m) throw new NotFoundException(`Payment method ${id} not found`);
      return m;
    } catch (err) {
      throw mapDuplicate(err);
    }
  }
}

function mapDuplicate(err: unknown): unknown {
  if ((err as { code?: number })?.code === 11000) {
    return new ConflictException('A payment method with this name exists');
  }
  return err;
}
