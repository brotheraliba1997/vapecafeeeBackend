import { SerialsService } from './serials.service';
import type { AuthUser } from '../auth/auth.types';
declare class RegisterSerialsDto {
    product: string;
    branch?: string;
    serials: string[];
    note?: string;
}
export declare class SerialsController {
    private readonly serials;
    constructor(serials: SerialsService);
    register(dto: RegisterSerialsDto, user: AuthUser): Promise<{
        added: number;
        products: number;
    }>;
    list(user: AuthUser, product?: string, branch?: string, status?: string, search?: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/serial.schema").SerialUnit, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/serial.schema").SerialUnit & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    lookup(serial: string): Promise<import("mongoose").Document<unknown, {}, import("./schemas/serial.schema").SerialUnit, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/serial.schema").SerialUnit & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    remove(id: string): Promise<void>;
}
export {};
