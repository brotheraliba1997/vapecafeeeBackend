import { DiscountType, OfferScope } from '../schemas/offer.schema';
export declare class CreateOfferDto {
    name: string;
    description?: string;
    scope: OfferScope;
    discountType: DiscountType;
    value: number;
    products?: string[];
    categories?: string[];
    minBillAmount?: number;
    maxDiscount?: number;
    startDate?: string;
    endDate?: string;
    isActive?: boolean;
}
declare const UpdateOfferDto_base: import("@nestjs/mapped-types", { with: { "resolution-mode": "import" } }).MappedType<Partial<CreateOfferDto>>;
export declare class UpdateOfferDto extends UpdateOfferDto_base {
}
export {};
