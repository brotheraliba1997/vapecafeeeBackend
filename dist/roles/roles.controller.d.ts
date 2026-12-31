import { RolesService } from './roles.service';
import { CreateRoleDto, UpdateRoleDto } from './dto/role.dto';
import { UsersService } from '../users/users.service';
export declare class RolesController {
    private readonly roles;
    private readonly users;
    constructor(roles: RolesService, users: UsersService);
    permissions(): {
        readonly inventory: {
            readonly 'inventory.read': "View products and stock";
            readonly 'inventory.create': "Add products";
            readonly 'inventory.update': "Edit products";
            readonly 'inventory.delete': "Delete products";
            readonly 'inventory.adjust': "Manually adjust stock";
        };
        readonly branch: {
            readonly 'branch.manage': "Create, edit and deactivate branches";
        };
        readonly stock: {
            readonly 'stock.read': "View stock transfers and stock counts";
            readonly 'stock.transfer': "Transfer stock between branches";
            readonly 'stock.count': "Record physical stock counts (shortage)";
            readonly 'stock.report': "View low-stock and shortage reports";
        };
        readonly employee: {
            readonly 'employee.read': "View employees";
            readonly 'employee.manage': "Add, edit and deactivate employees";
        };
        readonly attendance: {
            readonly 'attendance.read': "View attendance, shifts, holidays and reports";
            readonly 'attendance.manage': "Edit attendance, punches, shifts and holidays; import punches";
            readonly 'attendance.device': "Add and manage attendance machines";
        };
        readonly loan: {
            readonly 'loan.read': "View employee loans and advances";
            readonly 'loan.manage': "Give loans/advances and record repayments";
        };
        readonly leave: {
            readonly 'leave.apply': "Apply for own leave";
            readonly 'leave.read': "View all leave requests and balances";
            readonly 'leave.manage': "Approve/reject leaves and manage leave types";
        };
        readonly payroll: {
            readonly 'payroll.read': "View salary slips";
            readonly 'payroll.manage': "Generate, edit and pay salaries";
        };
        readonly finance: {
            readonly 'finance.read': "View expenses, other income and recurring expenses";
            readonly 'finance.manage': "Add/edit expenses, income, categories and recurring";
            readonly 'finance.report': "View profit & loss report";
        };
        readonly bill: {
            readonly 'bill.read': "View utility bills";
            readonly 'bill.manage': "Add, pay and edit utility bills / prepaid recharges";
        };
        readonly payment: {
            readonly 'payment.manage': "Add/edit payment methods (Cash, Card, JazzCash...)";
        };
        readonly customer: {
            readonly 'customer.read': "View customers, udhaar balances and khata";
            readonly 'customer.manage': "Add/edit customers and credit limits";
            readonly 'customer.collect': "Receive udhaar payments from customers";
        };
        readonly closing: {
            readonly 'closing.read': "View day closing / cash drawer report";
            readonly 'closing.manage': "Close and reopen the day";
        };
        readonly fbr: {
            readonly 'fbr.manage': "FBR settings per branch, status and re-sending";
        };
        readonly partner: {
            readonly 'partner.read': "View partners, shares, balances and statements";
            readonly 'partner.manage': "Manage partners, investments, withdrawals and profit distribution";
        };
        readonly category: {
            readonly 'category.read': "View categories";
            readonly 'category.manage': "Create, edit and delete categories";
        };
        readonly offer: {
            readonly 'offer.read': "View discounts and offers";
            readonly 'offer.manage': "Create, edit and delete discounts and offers";
        };
        readonly purchase: {
            readonly 'purchase.read': "View purchases";
            readonly 'purchase.create': "Record purchases";
            readonly 'purchase.update': "Edit purchase details";
            readonly 'purchase.delete': "Delete purchases";
        };
        readonly sale: {
            readonly 'sale.read': "View sales and download invoices";
            readonly 'sale.create': "Record sales";
            readonly 'sale.update': "Edit sale details";
            readonly 'sale.delete': "Delete (void) sales";
            readonly 'sale.summary': "View sales summary / revenue";
        };
        readonly role: {
            readonly 'role.read': "View roles";
            readonly 'role.manage': "Create, edit and delete roles";
        };
        readonly user: {
            readonly 'user.read': "View users";
            readonly 'user.manage': "Create, edit and delete users";
        };
    };
    create(dto: CreateRoleDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/role.schema").Role, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/role.schema").Role & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/role.schema").Role, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/role.schema").Role & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findOne(id: string): Promise<import("mongoose").Document<unknown, {}, import("./schemas/role.schema").Role, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/role.schema").Role & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    update(id: string, dto: UpdateRoleDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/role.schema").Role, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/role.schema").Role & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    remove(id: string): Promise<void>;
}
