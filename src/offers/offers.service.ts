import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter, Types } from 'mongoose';
import {
  DiscountType,
  Offer,
  OfferDocument,
  OfferScope,
} from './schemas/offer.schema';
import { CreateOfferDto, UpdateOfferDto } from './dto/offer.dto';
import { round2 } from '../common/build-line-items';

/** What the pricing step needs to know about one sale line. */
export interface PricingLine {
  product: Types.ObjectId;
  category?: Types.ObjectId | null;
  quantity: number;
  unitPrice: number;
}

export interface AppliedDiscount {
  amount: number;
  offerName?: string;
}

@Injectable()
export class OffersService {
  constructor(
    @InjectModel(Offer.name) private readonly offerModel: Model<Offer>,
  ) {}

  create(dto: CreateOfferDto): Promise<OfferDocument> {
    validateOffer(dto);
    return this.offerModel.create(dto);
  }

  /** GET /offers?active=true lists only offers running right now. */
  findAll(query: { active?: string; scope?: string }) {
    const filter: QueryFilter<Offer> =
      query.active === 'true' ? activeFilter(new Date()) : {};
    if (query.scope) filter.scope = query.scope as OfferScope;
    return this.offerModel
      .find(filter)
      .populate('products', 'name sku')
      .populate('categories', 'name')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string): Promise<OfferDocument> {
    const offer = await this.offerModel
      .findById(id)
      .populate('products', 'name sku')
      .populate('categories', 'name')
      .exec();
    if (!offer) throw new NotFoundException(`Offer ${id} not found`);
    return offer;
  }

  async update(id: string, dto: UpdateOfferDto): Promise<OfferDocument> {
    const offer = await this.offerModel.findById(id).exec();
    if (!offer) throw new NotFoundException(`Offer ${id} not found`);
    offer.set(dto);
    validateOffer(offer.toObject() as unknown as CreateOfferDto);
    await offer.save();
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const res = await this.offerModel.findByIdAndDelete(id).exec();
    if (!res) throw new NotFoundException(`Offer ${id} not found`);
  }

  /**
   * Picks the best active product/category offer for each line (offers do
   * not stack), then the best bill offer on what remains.
   */
  async price(lines: PricingLine[], at = new Date()) {
    const offers = await this.offerModel.find(activeFilter(at)).exec();
    const itemOffers = offers.filter((o) => o.scope !== OfferScope.Bill);
    const billOffers = offers.filter((o) => o.scope === OfferScope.Bill);

    const lineDiscounts: AppliedDiscount[] = lines.map((line) => {
      let best: AppliedDiscount = { amount: 0 };
      for (const offer of itemOffers) {
        if (!appliesTo(offer, line)) continue;
        const amount = lineDiscount(offer, line);
        if (amount > best.amount) best = { amount, offerName: offer.name };
      }
      return best;
    });

    const afterItems = round2(
      lines.reduce(
        (sum, l, i) => sum + l.unitPrice * l.quantity - lineDiscounts[i].amount,
        0,
      ),
    );

    let billDiscount: AppliedDiscount = { amount: 0 };
    for (const offer of billOffers) {
      if (afterItems < (offer.minBillAmount ?? 0)) continue;
      const amount = capped(
        offer,
        offer.discountType === DiscountType.Percentage
          ? (afterItems * offer.value) / 100
          : offer.value,
        afterItems,
      );
      if (amount > billDiscount.amount) {
        billDiscount = { amount, offerName: offer.name };
      }
    }

    return { lineDiscounts, billDiscount };
  }
}

function activeFilter(at: Date): QueryFilter<Offer> {
  return {
    isActive: true,
    $and: [
      { $or: [{ startDate: null }, { startDate: { $lte: at } }] },
      { $or: [{ endDate: null }, { endDate: { $gte: at } }] },
    ],
  };
}

function appliesTo(offer: OfferDocument, line: PricingLine): boolean {
  if (offer.scope === OfferScope.Product) {
    return offer.products.some((p) => p.equals(line.product));
  }
  return (
    !!line.category && offer.categories.some((c) => c.equals(line.category))
  );
}

function lineDiscount(offer: OfferDocument, line: PricingLine): number {
  const gross = line.unitPrice * line.quantity;
  const raw =
    offer.discountType === DiscountType.Percentage
      ? (gross * offer.value) / 100
      : offer.value * line.quantity;
  return capped(offer, raw, gross);
}

/** Applies maxDiscount and never discounts more than the amount itself. */
function capped(offer: OfferDocument, amount: number, ceiling: number) {
  let result = Math.min(amount, ceiling);
  if (offer.maxDiscount != null) result = Math.min(result, offer.maxDiscount);
  return round2(result);
}

function validateOffer(o: CreateOfferDto) {
  if (o.discountType === DiscountType.Percentage && o.value > 100) {
    throw new BadRequestException('A percentage discount cannot exceed 100');
  }
  if (o.scope === OfferScope.Product && !o.products?.length) {
    throw new BadRequestException('Pick at least one product for this offer');
  }
  if (o.scope === OfferScope.Category && !o.categories?.length) {
    throw new BadRequestException('Pick at least one category for this offer');
  }
  if (o.startDate && o.endDate && new Date(o.startDate) > new Date(o.endDate)) {
    throw new BadRequestException('startDate must be before endDate');
  }
}
