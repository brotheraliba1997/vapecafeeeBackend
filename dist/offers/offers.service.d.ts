import { Model, Types } from 'mongoose';
import { Offer, OfferDocument } from './schemas/offer.schema';
import { CreateOfferDto, UpdateOfferDto } from './dto/offer.dto';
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
export declare class OffersService {
    private readonly offerModel;
    constructor(offerModel: Model<Offer>);
    create(dto: CreateOfferDto): Promise<OfferDocument>;
    findAll(query: {
        active?: string;
        scope?: string;
    }): Promise<(import("mongoose").Document<unknown, {}, Offer, {}, import("mongoose").DefaultSchemaOptions> & Offer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findOne(id: string): Promise<OfferDocument>;
    update(id: string, dto: UpdateOfferDto): Promise<OfferDocument>;
    remove(id: string): Promise<void>;
    price(lines: PricingLine[], at?: Date): Promise<{
        lineDiscounts: AppliedDiscount[];
        billDiscount: AppliedDiscount;
    }>;
}
