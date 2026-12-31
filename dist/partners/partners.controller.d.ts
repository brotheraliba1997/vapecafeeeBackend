import { PartnersService } from './partners.service';
import { CreateDistributionDto, CreatePartnerDto, CreatePartnerEntryDto, CreatePartnershipDto, SetShareModeDto, UpdatePartnerDto, UpdatePartnerEntryDto, UpdatePartnershipDto } from './dto/partner.dto';
import type { AuthUser } from '../auth/auth.types';
export declare class PartnersController {
    private readonly partners;
    constructor(partners: PartnersService);
    create(dto: CreatePartnerDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/partner.schemas").Partner, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/partner.schemas").Partner & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(user: AuthUser, branch?: string): Promise<{
        partnerships: {
            _id: import("mongoose").Types.ObjectId;
            branch: import("mongoose").Types.ObjectId;
            sharePercent: number;
            isActive: boolean;
            balance: number;
        }[];
        totalBalance: number;
        name: string;
        cnic?: string;
        phone?: string;
        isActive: boolean;
        _id: import("mongoose").Types.ObjectId;
        __v: number;
    }[]>;
    setShareMode(dto: SetShareModeDto, user: AuthUser): Promise<{
        branch: string;
        shareMode: import("./schemas/partner.schemas").ShareMode;
        ready: boolean;
        problem: string | null;
        current: {
            partner: import("mongoose").Types.ObjectId;
            name: string;
            percent: number;
            capital: number | undefined;
        }[];
        partnerships: (import("mongoose").Document<unknown, {}, import("./schemas/partner.schemas").Partnership, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/partner.schemas").Partnership & {
            _id: import("mongoose").Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        })[];
    }>;
    addShare(dto: CreatePartnershipDto, user: AuthUser): Promise<import("mongoose").PopulateDocumentResult<import("mongoose").Document<unknown, {}, import("./schemas/partner.schemas").Partnership, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/partner.schemas").Partnership & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("./schemas/partner.schemas").Partnership, import("./schemas/partner.schemas").Partnership>>;
    branchShares(user: AuthUser, branch?: string): Promise<{
        branch: string;
        shareMode: import("./schemas/partner.schemas").ShareMode;
        ready: boolean;
        problem: string | null;
        current: {
            partner: import("mongoose").Types.ObjectId;
            name: string;
            percent: number;
            capital: number | undefined;
        }[];
        partnerships: (import("mongoose").Document<unknown, {}, import("./schemas/partner.schemas").Partnership, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/partner.schemas").Partnership & {
            _id: import("mongoose").Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        })[];
    }>;
    updateShare(id: string, dto: UpdatePartnershipDto): Promise<import("mongoose").PopulateDocumentResult<import("mongoose").Document<unknown, {}, import("./schemas/partner.schemas").Partnership, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/partner.schemas").Partnership & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("./schemas/partner.schemas").Partnership, import("./schemas/partner.schemas").Partnership>>;
    createEntry(dto: CreatePartnerEntryDto, user: AuthUser): Promise<import("mongoose").PopulateDocumentResult<import("mongoose").Document<unknown, {}, import("./schemas/partner.schemas").PartnerEntry, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/partner.schemas").PartnerEntry & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("./schemas/partner.schemas").PartnerEntry, import("./schemas/partner.schemas").PartnerEntry>>;
    findEntries(user: AuthUser, partner?: string, branch?: string, type?: string, from?: string, to?: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/partner.schemas").PartnerEntry, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/partner.schemas").PartnerEntry & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    updateEntry(id: string, dto: UpdatePartnerEntryDto, user: AuthUser): Promise<import("mongoose").PopulateDocumentResult<import("mongoose").Document<unknown, {}, import("./schemas/partner.schemas").PartnerEntry, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/partner.schemas").PartnerEntry & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("./schemas/partner.schemas").PartnerEntry, import("./schemas/partner.schemas").PartnerEntry>>;
    removeEntry(id: string, user: AuthUser): Promise<void>;
    distribute(dto: CreateDistributionDto, user: AuthUser): Promise<import("mongoose").PopulateDocumentResult<import("mongoose").Document<unknown, {}, import("./schemas/partner.schemas").ProfitDistribution, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/partner.schemas").ProfitDistribution & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("./schemas/partner.schemas").ProfitDistribution, import("./schemas/partner.schemas").ProfitDistribution>>;
    findDistributions(user: AuthUser, branch?: string): Promise<(import("mongoose").Document<unknown, {}, import("./schemas/partner.schemas").ProfitDistribution, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/partner.schemas").ProfitDistribution & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findDistribution(id: string, user: AuthUser): Promise<import("mongoose").PopulateDocumentResult<import("mongoose").Document<unknown, {}, import("./schemas/partner.schemas").ProfitDistribution, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/partner.schemas").ProfitDistribution & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, import("./schemas/partner.schemas").ProfitDistribution, import("./schemas/partner.schemas").ProfitDistribution>>;
    removeDistribution(id: string, user: AuthUser): Promise<void>;
    findOne(id: string): Promise<import("mongoose").Document<unknown, {}, import("./schemas/partner.schemas").Partner, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/partner.schemas").Partner & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    update(id: string, dto: UpdatePartnerDto): Promise<import("mongoose").Document<unknown, {}, import("./schemas/partner.schemas").Partner, {}, import("mongoose").DefaultSchemaOptions> & import("./schemas/partner.schemas").Partner & {
        _id: import("mongoose").Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    statement(id: string, user: AuthUser, branch?: string, from?: string, to?: string): Promise<{
        partner: {
            _id: import("mongoose").Types.ObjectId;
            name: string;
        };
        from: string | null;
        to: string | null;
        openingBalance: number;
        totals: Record<import("./schemas/partner.schemas").PartnerEntryType, number>;
        closingBalance: number;
        lines: {
            _id: import("mongoose").Types.ObjectId;
            entryNo: string;
            date: Date;
            branch: import("mongoose").Types.ObjectId;
            type: import("./schemas/partner.schemas").PartnerEntryType;
            description: string;
            credit: number;
            debit: number;
            balance: number;
        }[];
    }>;
    statementExcel(id: string, user: AuthUser, branch?: string, from?: string, to?: string): Promise<import("@nestjs/common").StreamableFile>;
}
