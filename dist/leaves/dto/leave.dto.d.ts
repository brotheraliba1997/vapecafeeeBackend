export declare class CreateLeaveTypeDto {
    name: string;
    yearlyQuota?: number | null;
    isPaid?: boolean;
    isActive?: boolean;
}
declare const UpdateLeaveTypeDto_base: import("@nestjs/mapped-types", { with: { "resolution-mode": "import" } }).MappedType<Partial<CreateLeaveTypeDto>>;
export declare class UpdateLeaveTypeDto extends UpdateLeaveTypeDto_base {
}
export declare class ApplyLeaveDto {
    employee?: string;
    leaveType: string;
    fromDate: string;
    toDate: string;
    reason?: string;
}
export declare class ReviewLeaveDto {
    status: 'approved' | 'rejected';
    note?: string;
}
export {};
