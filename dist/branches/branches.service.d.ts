import { OnModuleInit } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { Branch, BranchDocument } from './schemas/branch.schema';
import { BranchFbrDto, CreateBranchDto, UpdateBranchDto } from './dto/branch.dto';
export declare class BranchesService implements OnModuleInit {
    private readonly branchModel;
    constructor(branchModel: Model<Branch>);
    onModuleInit(): Promise<void>;
    create(dto: CreateBranchDto): Promise<BranchDocument>;
    findAll(onlyId?: string): Promise<(import("mongoose").Document<unknown, {}, Branch, {}, import("mongoose").DefaultSchemaOptions> & Branch & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findActive(): Promise<(import("mongoose").Document<unknown, {}, Branch, {}, import("mongoose").DefaultSchemaOptions> & Branch & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findOne(id: string): Promise<BranchDocument>;
    findActiveOrFail(id: string): Promise<BranchDocument>;
    update(id: string, dto: UpdateBranchDto): Promise<BranchDocument>;
    setFbr(id: string, dto: BranchFbrDto): Promise<BranchDocument>;
    getFbrConfig(id: string | Types.ObjectId): Promise<{
        enabled: boolean;
        posId: number | undefined;
        token: string | undefined;
        name: string;
    }>;
    deactivate(id: string): Promise<BranchDocument>;
}
