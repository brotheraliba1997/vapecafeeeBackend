export declare class CreateUserDto {
    name: string;
    email: string;
    password: string;
    role: string;
    branch?: string | null;
    isActive?: boolean;
}
declare const UpdateUserDto_base: import("@nestjs/mapped-types", { with: { "resolution-mode": "import" } }).MappedType<Partial<CreateUserDto>>;
export declare class UpdateUserDto extends UpdateUserDto_base {
}
export {};
