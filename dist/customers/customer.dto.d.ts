export declare class CreateCustomerDto {
    name: string;
    phone?: string;
    cnic?: string;
    ntn?: string;
    address?: string;
    creditLimit?: number | null;
    note?: string;
    isActive?: boolean;
}
declare const UpdateCustomerDto_base: import("@nestjs/mapped-types", { with: { "resolution-mode": "import" } }).MappedType<Partial<CreateCustomerDto>>;
export declare class UpdateCustomerDto extends UpdateCustomerDto_base {
}
export declare class ReceivePaymentDto {
    amount: number;
    paymentMethod?: string;
    reference?: string;
    branch?: string;
    date?: string;
    note?: string;
}
export {};
