import { Model, Types } from 'mongoose';
import { BranchShareSetting, ShareMode, Partner, PartnerDocument, PartnerEntry, PartnerEntryType, Partnership, ProfitDistribution } from './schemas/partner.schemas';
import { CreateDistributionDto, CreatePartnerDto, CreatePartnerEntryDto, CreatePartnershipDto, SetShareModeDto, UpdatePartnerDto, UpdatePartnerEntryDto, UpdatePartnershipDto } from './dto/partner.dto';
import { BranchesService } from '../branches/branches.service';
import { FinanceService } from '../finance/finance.service';
import { CounterService } from '../common/counter.service';
export interface Scope {
    branch?: string;
}
export declare class PartnersService {
    private readonly partnerModel;
    private readonly partnershipModel;
    private readonly entryModel;
    private readonly distributionModel;
    private readonly settingModel;
    private readonly branches;
    private readonly finance;
    private readonly counter;
    constructor(partnerModel: Model<Partner>, partnershipModel: Model<Partnership>, entryModel: Model<PartnerEntry>, distributionModel: Model<ProfitDistribution>, settingModel: Model<BranchShareSetting>, branches: BranchesService, finance: FinanceService, counter: CounterService);
    createPartner(dto: CreatePartnerDto): Promise<import("mongoose").Document<unknown, {}, Partner, {}, import("mongoose").DefaultSchemaOptions> & Partner & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    findPartners(scope: Scope): Promise<{
        partnerships: {
            _id: Types.ObjectId;
            branch: Types.ObjectId;
            sharePercent: number;
            isActive: boolean;
            balance: number;
        }[];
        totalBalance: number;
        name: string;
        cnic?: string;
        phone?: string;
        isActive: boolean;
        _id: Types.ObjectId;
        __v: number;
    }[]>;
    findPartner(id: string): Promise<PartnerDocument>;
    updatePartner(id: string, dto: UpdatePartnerDto): Promise<import("mongoose").Document<unknown, {}, Partner, {}, import("mongoose").DefaultSchemaOptions> & Partner & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }>;
    addPartnership(dto: CreatePartnershipDto): Promise<import("mongoose").PopulateDocumentResult<import("mongoose").Document<unknown, {}, Partnership, {}, import("mongoose").DefaultSchemaOptions> & Partnership & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, Partnership, Partnership>>;
    branchShares(branch: string): Promise<{
        branch: string;
        shareMode: ShareMode;
        ready: boolean;
        problem: string | null;
        current: {
            partner: Types.ObjectId;
            name: string;
            percent: number;
            capital: number | undefined;
        }[];
        partnerships: (import("mongoose").Document<unknown, {}, Partnership, {}, import("mongoose").DefaultSchemaOptions> & Partnership & {
            _id: Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        })[];
    }>;
    getShareMode(branch: string): Promise<ShareMode>;
    setShareMode(dto: SetShareModeDto): Promise<{
        branch: string;
        shareMode: ShareMode;
        ready: boolean;
        problem: string | null;
        current: {
            partner: Types.ObjectId;
            name: string;
            percent: number;
            capital: number | undefined;
        }[];
        partnerships: (import("mongoose").Document<unknown, {}, Partnership, {}, import("mongoose").DefaultSchemaOptions> & Partnership & {
            _id: Types.ObjectId;
        } & {
            __v: number;
        } & {
            id: string;
        })[];
    }>;
    currentShares(branch: string, asOf: Date): Promise<{
        mode: ShareMode;
        partners: {
            partner: Types.ObjectId;
            name: string;
            weight: number;
            percent: number;
            capital?: number;
        }[];
        problem: string | undefined;
    }>;
    private capitalByPartner;
    updatePartnership(id: string, dto: UpdatePartnershipDto): Promise<import("mongoose").PopulateDocumentResult<import("mongoose").Document<unknown, {}, Partnership, {}, import("mongoose").DefaultSchemaOptions> & Partnership & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, Partnership, Partnership>>;
    private assertShareFits;
    createEntry(dto: CreatePartnerEntryDto, userId: string): Promise<import("mongoose").PopulateDocumentResult<import("mongoose").Document<unknown, {}, PartnerEntry, {}, import("mongoose").DefaultSchemaOptions> & PartnerEntry & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, PartnerEntry, PartnerEntry>>;
    findEntries(query: Scope & {
        partner?: string;
        type?: string;
        from?: string;
        to?: string;
    }): Promise<(import("mongoose").Document<unknown, {}, PartnerEntry, {}, import("mongoose").DefaultSchemaOptions> & PartnerEntry & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    private getEntry;
    findEntry(id: string, scope: Scope): Promise<import("mongoose").PopulateDocumentResult<import("mongoose").Document<unknown, {}, PartnerEntry, {}, import("mongoose").DefaultSchemaOptions> & PartnerEntry & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, PartnerEntry, PartnerEntry>>;
    updateEntry(id: string, dto: UpdatePartnerEntryDto, scope: Scope): Promise<import("mongoose").PopulateDocumentResult<import("mongoose").Document<unknown, {}, PartnerEntry, {}, import("mongoose").DefaultSchemaOptions> & PartnerEntry & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, PartnerEntry, PartnerEntry>>;
    removeEntry(id: string, scope: Scope): Promise<void>;
    private assertManual;
    distribute(dto: CreateDistributionDto, userId: string): Promise<import("mongoose").PopulateDocumentResult<import("mongoose").Document<unknown, {}, ProfitDistribution, {}, import("mongoose").DefaultSchemaOptions> & ProfitDistribution & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, ProfitDistribution, ProfitDistribution>>;
    findDistributions(scope: Scope): Promise<(import("mongoose").Document<unknown, {}, ProfitDistribution, {}, import("mongoose").DefaultSchemaOptions> & ProfitDistribution & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findDistribution(id: string, scope: Scope): Promise<import("mongoose").PopulateDocumentResult<import("mongoose").Document<unknown, {}, ProfitDistribution, {}, import("mongoose").DefaultSchemaOptions> & ProfitDistribution & {
        _id: Types.ObjectId;
    } & {
        __v: number;
    } & {
        id: string;
    }, {}, ProfitDistribution, ProfitDistribution>>;
    removeDistribution(id: string, scope: Scope): Promise<void>;
    private balances;
    balanceOf(partner: string, branch: string): Promise<number>;
    statement(partnerId: string, query: Scope & {
        from?: string;
        to?: string;
    }): Promise<{
        partner: {
            _id: Types.ObjectId;
            name: string;
        };
        from: string | null;
        to: string | null;
        openingBalance: number;
        totals: Record<PartnerEntryType, number>;
        closingBalance: number;
        lines: {
            _id: Types.ObjectId;
            entryNo: string;
            date: Date;
            branch: Types.ObjectId;
            type: PartnerEntryType;
            description: string;
            credit: number;
            debit: number;
            balance: number;
        }[];
    }>;
}
