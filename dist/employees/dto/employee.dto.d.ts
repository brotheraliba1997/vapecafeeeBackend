export declare class CreateEmployeeDto {
    name: string;
    phone?: string;
    cnic?: string;
    designation?: string;
    branch?: string;
    joinDate: string;
    monthlySalary: number;
    user?: string | null;
    deviceUserId?: string | null;
    shift?: string | null;
    isActive?: boolean;
}
declare const UpdateEmployeeDto_base: import("@nestjs/mapped-types", { with: { "resolution-mode": "import" } }).MappedType<Partial<CreateEmployeeDto>>;
export declare class UpdateEmployeeDto extends UpdateEmployeeDto_base {
}
export declare class EmployeeExitDto {
    status: 'resigned' | 'terminated';
    leftDate: string;
    reason?: string;
}
export {};
