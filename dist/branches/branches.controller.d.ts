import { BranchesService } from './branches.service';
import { BranchFbrDto, CreateBranchDto, UpdateBranchDto } from './dto/branch.dto';
import type { AuthUser } from '../auth/auth.types';
export declare class BranchesController {
    private readonly branches;
    constructor(branches: BranchesService);
    create(dto: CreateBranchDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/branch.schema").Branch, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/branch.schema").Branch & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(user: AuthUser): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/branch.schema").Branch, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/branch.schema").Branch & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findOne(id: string, user: AuthUser): Promise<import("mongoose").Document<unknown, {}, import("./schemas/branch.schema").Branch, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/branch.schema").Branch & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    update(id: string, dto: UpdateBranchDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/branch.schema").Branch, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/branch.schema").Branch & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    setFbr(id: string, dto: BranchFbrDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/branch.schema").Branch, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/branch.schema").Branch & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    deactivate(id: string): Promise<import("mongoose").Document<unknown, {}, import("./schemas/branch.schema").Branch, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/branch.schema").Branch & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
}
