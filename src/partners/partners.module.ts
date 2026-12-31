import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  BranchShareSetting,
  BranchShareSettingSchema,
  Partner,
  PartnerEntry,
  PartnerEntrySchema,
  PartnerSchema,
  Partnership,
  PartnershipSchema,
  ProfitDistribution,
  ProfitDistributionSchema,
} from './schemas/partner.schemas';
import { PartnersService } from './partners.service';
import { PartnersController } from './partners.controller';
import { BranchesModule } from '../branches/branches.module';
import { FinanceModule } from '../finance/finance.module';
import { CounterModule } from '../common/counter.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Partner.name, schema: PartnerSchema },
      { name: Partnership.name, schema: PartnershipSchema },
      { name: PartnerEntry.name, schema: PartnerEntrySchema },
      { name: ProfitDistribution.name, schema: ProfitDistributionSchema },
      { name: BranchShareSetting.name, schema: BranchShareSettingSchema },
    ]),
    BranchesModule,
    FinanceModule,
    CounterModule,
  ],
  controllers: [PartnersController],
  providers: [PartnersService],
})
export class PartnersModule {}
