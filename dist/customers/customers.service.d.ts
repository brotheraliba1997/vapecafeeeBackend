import { Model, Types } from 'mongoose';
import { Customer, CustomerDocument, CustomerPayment } from './customer.schemas';
import { CreateCustomerDto, ReceivePaymentDto, UpdateCustomerDto } from './customer.dto';
import { Sale } from '../sale/schemas/sale.schema';
import { PaymentKind } from '../payment-methods/payment-method.schema';
import { PaymentMethodsService } from '../payment-methods/payment-methods.service';
import { BranchesService } from '../branches/branches.service';
import { CounterService } from '../common/counter.service';
export declare class CustomersService {
    private readonly customerModel;
    private readonly paymentModel;
    private readonly saleModel;
    private readonly methods;
    private readonly branches;
    private readonly counter;
    constructor(customerModel: Model<Customer>, paymentModel: Model<CustomerPayment>, saleModel: Model<Sale>, methods: PaymentMethodsService, branches: BranchesService, counter: CounterService);
    create(dto: CreateCustomerDto): Promise<import("mongoose").Document<unknown, {}, Customer, {}, import("mongoose").DefaultSchemaOptions> & Customer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(query: {
        search?: string;
        withBalance?: string;
    }): Promise<{
        balance: number;
        name: string;
        phone?: string;
        cnic?: string;
        ntn?: string;
        address?: string;
        creditLimit: number | null;
        note?: string;
        isActive: boolean;
        _id: Types.ObjectId;
        __v: number;
    }[]>;
    findOne(id: string): Promise<import("mongoose").Document<unknown, {}, Customer, {}, import("mongoose").DefaultSchemaOptions> & Customer & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findOneWithBalance(id: string): Promise<{
        balance: number;
        name: string;
        phone?: string;
        cnic?: string;
        ntn?: string;
        address?: string;
        creditLimit: number | null;
        note?: string;
        isActive: boolean;
        _id: Types.ObjectId;
        __v: number;
    }>;
    update(id: string, dto: UpdateCustomerDto): Promise<{
        balance: number;
        name: string;
        phone?: string;
        cnic?: string;
        ntn?: string;
        address?: string;
        creditLimit: number | null;
        note?: string;
        isActive: boolean;
        _id: Types.ObjectId;
        __v: number;
    }>;
    checkForSale(customerId: string | undefined, kind: PaymentKind, amount: number): Promise<CustomerDocument | null>;
    receivePayment(customerId: string, dto: ReceivePaymentDto, branch: string, userId: string): Promise<{
        payment: import("mongoose").Document<unknown, {}, CustomerPayment, {}, import("mongoose").DefaultSchemaOptions> & CustomerPayment & {
            _id: Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        };
        balance: number;
    }>;
    removePayment(paymentId: string, branch?: string): Promise<void>;
    ledger(customerId: string, query: {
        from?: string;
        to?: string;
    }): Promise<{
        customer: {
            _id: Types.ObjectId;
            name: string;
            phone: string | undefined;
            creditLimit: number | null;
        };
        openingBalance: number;
        closingBalance: number;
        lines: ({
            balance: number;
            date: Date;
            ref: string;
            type: "sale";
            branch: Types.ObjectId;
            description: string;
            debit: number;
            credit: number;
        } | {
            balance: number;
            date: Date;
            ref: string;
            type: "payment";
            branch: Types.ObjectId;
            description: string;
            debit: number;
            credit: number;
        })[];
    }>;
    paymentsBetween(branch: string, start: Date, end: Date): Promise<(import("mongoose").Document<unknown, {}, CustomerPayment, {}, import("mongoose").DefaultSchemaOptions> & CustomerPayment & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    balanceOf(customer: Types.ObjectId, dateCond?: Record<string, Date>): Promise<number>;
    private balances;
}
