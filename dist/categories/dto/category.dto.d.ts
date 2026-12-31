export declare class CreateCategoryDto {
    name: string;
    description?: string;
    isActive?: boolean;
}
declare const UpdateCategoryDto_base: import("@nestjs/mapped-types", { with: { "resolution-mode": "import" } }).MappedType<Partial<CreateCategoryDto>>;
export declare class UpdateCategoryDto extends UpdateCategoryDto_base {
}
export {};
