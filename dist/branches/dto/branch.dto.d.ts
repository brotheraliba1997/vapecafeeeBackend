export declare class CreateBranchDto {
    name: string;
    code: string;
    address?: string;
    phone?: string;
    isActive?: boolean;
}
declare const UpdateBranchDto_base: import("@nestjs/mapped-types", { with: { "resolution-mode": "import" } }).MappedType<Partial<CreateBranchDto>>;
export declare class UpdateBranchDto extends UpdateBranchDto_base {
}
export declare class BranchFbrDto {
    fbrEnabled: boolean;
    fbrPosId?: number;
    fbrToken?: string;
}
export {};
