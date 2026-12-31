import { Model } from 'mongoose';
import { Employee, EmployeeDocument } from './schemas/employee.schema';
import { CreateEmployeeDto, EmployeeExitDto, UpdateEmployeeDto } from './dto/employee.dto';
import { BranchesService } from '../branches/branches.service';
export interface Scope {
    branch?: string;
}
export declare class EmployeesService {
    private readonly employeeModel;
    private readonly branches;
    constructor(employeeModel: Model<Employee>, branches: BranchesService);
    create(dto: CreateEmployeeDto, branch: string): Promise<import("mongoose").Document<unknown, {}, Employee, {}, import("mongoose").DefaultSchemaOptions> & Employee & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(query: Scope & {
        search?: string;
        active?: string;
        status?: string;
    }): Promise<(import("mongoose").Document<unknown, {}, Employee, {}, import("mongoose").DefaultSchemaOptions> & Employee & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    getOwned(id: string, scope: Scope): Promise<EmployeeDocument>;
    findOne(id: string, scope: Scope): Promise<EmployeeDocument>;
    update(id: string, dto: UpdateEmployeeDto, scope: Scope): Promise<import("mongoose").Document<unknown, {}, Employee, {}, import("mongoose").DefaultSchemaOptions> & Employee & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    exit(id: string, dto: EmployeeExitDto, scope: Scope): Promise<import("mongoose").Document<unknown, {}, Employee, {}, import("mongoose").DefaultSchemaOptions> & Employee & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    rejoin(id: string, scope: Scope): Promise<import("mongoose").Document<unknown, {}, Employee, {}, import("mongoose").DefaultSchemaOptions> & Employee & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    private checkShift;
    findByUser(userId: string): Promise<(import("mongoose").Document<unknown, {}, Employee, {}, import("mongoose").DefaultSchemaOptions> & Employee & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    findForPayroll(monthStart: Date, monthEnd: Date, branch?: string): Promise<(import("mongoose").Document<unknown, {}, Employee, {}, import("mongoose").DefaultSchemaOptions> & Employee & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
}
