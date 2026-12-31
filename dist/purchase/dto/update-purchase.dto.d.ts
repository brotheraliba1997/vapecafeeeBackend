import { CreatePurchaseDto } from './create-purchase.dto';
declare const UpdatePurchaseDto_base: import("@nestjs/mapped-types", { with: { "resolution-mode": "import" } }).MappedType<Partial<Omit<CreatePurchaseDto, "branch" | "items" | "discount">>>;
export declare class UpdatePurchaseDto extends UpdatePurchaseDto_base {
}
export {};
