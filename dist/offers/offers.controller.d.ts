import { OffersService } from './offers.service';
import { CreateOfferDto, UpdateOfferDto } from './dto/offer.dto';
export declare class OffersController {
    private readonly offers;
    constructor(offers: OffersService);
    create(dto: CreateOfferDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/offer.schema").Offer, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/offer.schema").Offer & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(active?: string, scope?: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/offer.schema").Offer, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/offer.schema").Offer & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findOne(id: string): Promise<import("mongoose").Document<unknown, {}, import("./schemas/offer.schema").Offer, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/offer.schema").Offer & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    update(id: string, dto: UpdateOfferDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/offer.schema").Offer, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/offer.schema").Offer & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    remove(id: string): Promise<void>;
}
