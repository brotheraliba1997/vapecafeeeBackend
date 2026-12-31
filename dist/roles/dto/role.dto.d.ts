export declare class CreateRoleDto {
    name: string;
    description?: string;
    permissions: string[];
}
declare const UpdateRoleDto_base: import("@nestjs/mapped-types", { with: { "resolution-mode": "import" } }).MappedType<Partial<CreateRoleDto>>;
export declare class UpdateRoleDto extends UpdateRoleDto_base {
}
export {};
