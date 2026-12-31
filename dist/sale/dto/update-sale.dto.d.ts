import { CreateSaleDto } from './create-sale.dto';
declare const UpdateSaleDto_base: import("@nestjs/mapped-types", { with: { "resolution-mode": "import" } }).MappedType<Partial<Pick<CreateSaleDto, "note" | "customerPhone">>>;
export declare class UpdateSaleDto extends UpdateSaleDto_base {
}
export {};
