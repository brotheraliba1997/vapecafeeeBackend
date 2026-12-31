import { PaymentMethod } from '../../finance/schemas/finance.schemas';
import { PartnerEntryType, ShareMode } from '../schemas/partner.schemas';
export declare class CreatePartnerDto {
    name: string;
    cnic?: string;
    phone?: string;
    isActive?: boolean;
}
declare const UpdatePartnerDto_base: import("@nestjs/mapped-types", { with: { "resolution-mode": "import" } }).MappedType<Partial<CreatePartnerDto>>;
export declare class UpdatePartnerDto extends UpdatePartnerDto_base {
}
export declare class CreatePartnershipDto {
    partner: string;
    branch: string;
    sharePercent?: number;
}
export declare class UpdatePartnershipDto {
    sharePercent?: number;
    isActive?: boolean;
}
export declare class CreatePartnerEntryDto {
    partner: string;
    branch: string;
    type: PartnerEntryType;
    amount: number;
    date?: string;
    description?: string;
    category?: string;
    paymentMethod?: PaymentMethod;
}
declare const UpdatePartnerEntryDto_base: import("@nestjs/mapped-types", { with: { "resolution-mode": "import" } }).MappedType<Partial<Omit<CreatePartnerEntryDto, "branch" | "partner" | "category" | "type" | "paymentMethod">>>;
export declare class UpdatePartnerEntryDto extends UpdatePartnerEntryDto_base {
}
export declare class SetShareModeDto {
    branch: string;
    shareMode: ShareMode;
}
export declare class CreateDistributionDto {
    branch: string;
    fromDate: string;
    toDate: string;
    note?: string;
}
export {};
