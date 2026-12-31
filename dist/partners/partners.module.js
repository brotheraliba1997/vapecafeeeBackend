"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PartnersModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const partner_schemas_1 = require("./schemas/partner.schemas");
const partners_service_1 = require("./partners.service");
const partners_controller_1 = require("./partners.controller");
const branches_module_1 = require("../branches/branches.module");
const finance_module_1 = require("../finance/finance.module");
const counter_service_1 = require("../common/counter.service");
let PartnersModule = class PartnersModule {
};
exports.PartnersModule = PartnersModule;
exports.PartnersModule = PartnersModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: partner_schemas_1.Partner.name, schema: partner_schemas_1.PartnerSchema },
                { name: partner_schemas_1.Partnership.name, schema: partner_schemas_1.PartnershipSchema },
                { name: partner_schemas_1.PartnerEntry.name, schema: partner_schemas_1.PartnerEntrySchema },
                { name: partner_schemas_1.ProfitDistribution.name, schema: partner_schemas_1.ProfitDistributionSchema },
                { name: partner_schemas_1.BranchShareSetting.name, schema: partner_schemas_1.BranchShareSettingSchema },
            ]),
            branches_module_1.BranchesModule,
            finance_module_1.FinanceModule,
            counter_service_1.CounterModule,
        ],
        controllers: [partners_controller_1.PartnersController],
        providers: [partners_service_1.PartnersService],
    })
], PartnersModule);
//# sourceMappingURL=partners.module.js.map