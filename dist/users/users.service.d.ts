import { OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';
import { RolesService } from '../roles/roles.service';
import { AuthUser } from '../auth/auth.types';
import { BranchesService } from '../branches/branches.service';
export declare class UsersService implements OnApplicationBootstrap {
    private readonly userModel;
    private readonly roles;
    private readonly branches;
    private readonly config;
    private readonly logger;
    constructor(userModel: Model<User>, roles: RolesService, branches: BranchesService, config: ConfigService);
    onApplicationBootstrap(): Promise<void>;
    create(dto: CreateUserDto): Promise<UserDocument>;
    findAll(): Promise<(import("mongoose").Document<unknown, {}, User, {}, import("mongoose").DefaultSchemaOptions> & User & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findOne(id: string): Promise<UserDocument>;
    countByRole(roleId: string): Promise<number>;
    update(id: string, dto: UpdateUserDto, actingUserId: string): Promise<UserDocument>;
    remove(id: string, actingUserId: string): Promise<void>;
    verifyCredentials(email: string, password: string): Promise<string | null>;
    loadAuthUser(id: string): Promise<AuthUser | null>;
}
