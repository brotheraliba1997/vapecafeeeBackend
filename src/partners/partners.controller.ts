import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { PartnersService } from './partners.service';
import {
  CreateDistributionDto,
  CreatePartnerDto,
  CreatePartnerEntryDto,
  CreatePartnershipDto,
  SetShareModeDto,
  UpdatePartnerDto,
  UpdatePartnerEntryDto,
  UpdatePartnershipDto,
} from './dto/partner.dto';
import { CurrentUser, RequirePermissions } from '../auth/decorators';
import type { AuthUser } from '../auth/auth.types';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { requireBranch, resolveBranch } from '../common/branch-scope';
import { addSheet, DATE, MONEY, newWorkbook, toFile } from '../excel/workbook';

@Controller('partners')
export class PartnersController {
  constructor(private readonly partners: PartnersService) {}

  // ----- Partners -----

  @Post()
  @RequirePermissions('partner.manage')
  create(@Body() dto: CreatePartnerDto) {
    return this.partners.createPartner(dto);
  }

  /** Partners with their branch shares and balances. ?branch=<id> to filter. */
  @Get()
  @RequirePermissions('partner.read')
  findAll(@CurrentUser() user: AuthUser, @Query('branch') branch?: string) {
    return this.partners.findPartners({ branch: resolveBranch(user, branch) });
  }

  // ----- Share mode (per branch) -----

  /**
   * Body: { branch, shareMode: "fixed" | "investment" }
   * fixed = agreed % per partner; investment = % by net money put in.
   */
  @Patch('share-mode')
  @RequirePermissions('partner.manage')
  setShareMode(@Body() dto: SetShareModeDto, @CurrentUser() user: AuthUser) {
    requireBranch(user, dto.branch);
    return this.partners.setShareMode(dto);
  }

  // ----- Branch shares -----

  /** Body: { partner, branch, sharePercent } */
  @Post('shares')
  @RequirePermissions('partner.manage')
  addShare(@Body() dto: CreatePartnershipDto, @CurrentUser() user: AuthUser) {
    requireBranch(user, dto.branch);
    return this.partners.addPartnership(dto);
  }

  /** GET /partners/shares?branch=<id>: who owns how much of the branch. */
  @Get('shares')
  @RequirePermissions('partner.read')
  branchShares(
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
  ) {
    return this.partners.branchShares(requireBranch(user, branch));
  }

  @Patch('shares/:id')
  @RequirePermissions('partner.manage')
  updateShare(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdatePartnershipDto,
  ) {
    return this.partners.updatePartnership(id, dto);
  }

  // ----- Investment / withdrawal / expense entries -----

  /** Body: { partner, branch, type: investment|withdrawal|expense, amount, date?, description?, category? } */
  @Post('entries')
  @RequirePermissions('partner.manage')
  createEntry(
    @Body() dto: CreatePartnerEntryDto,
    @CurrentUser() user: AuthUser,
  ) {
    requireBranch(user, dto.branch);
    return this.partners.createEntry(dto, user.id);
  }

  /** GET /partners/entries?partner=&branch=&type=&from=&to= */
  @Get('entries')
  @RequirePermissions('partner.read')
  findEntries(
    @CurrentUser() user: AuthUser,
    @Query('partner') partner?: string,
    @Query('branch') branch?: string,
    @Query('type') type?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.partners.findEntries({
      branch: resolveBranch(user, branch),
      partner,
      type,
      from,
      to,
    });
  }

  @Patch('entries/:id')
  @RequirePermissions('partner.manage')
  updateEntry(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdatePartnerEntryDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.partners.updateEntry(id, dto, { branch: resolveBranch(user) });
  }

  @Delete('entries/:id')
  @HttpCode(204)
  @RequirePermissions('partner.manage')
  removeEntry(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.partners.removeEntry(id, { branch: resolveBranch(user) });
  }

  // ----- Profit distribution -----

  /** Body: { branch, fromDate, toDate, note? } */
  @Post('distributions')
  @RequirePermissions('partner.manage')
  distribute(
    @Body() dto: CreateDistributionDto,
    @CurrentUser() user: AuthUser,
  ) {
    requireBranch(user, dto.branch);
    return this.partners.distribute(dto, user.id);
  }

  @Get('distributions')
  @RequirePermissions('partner.read')
  findDistributions(
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
  ) {
    return this.partners.findDistributions({
      branch: resolveBranch(user, branch),
    });
  }

  @Get('distributions/:id')
  @RequirePermissions('partner.read')
  findDistribution(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.partners.findDistribution(id, { branch: resolveBranch(user) });
  }

  /** Undo a distribution (removes its profit/loss entries). */
  @Delete('distributions/:id')
  @HttpCode(204)
  @RequirePermissions('partner.manage')
  removeDistribution(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.partners.removeDistribution(id, {
      branch: resolveBranch(user),
    });
  }

  // ----- One partner -----

  @Get(':id')
  @RequirePermissions('partner.read')
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.partners.findPartner(id);
  }

  @Patch(':id')
  @RequirePermissions('partner.manage')
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdatePartnerDto,
  ) {
    return this.partners.updatePartner(id, dto);
  }

  /** GET /partners/:id/statement?branch=&from=&to= : capital account with running balance. */
  @Get(':id/statement')
  @RequirePermissions('partner.read')
  statement(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.partners.statement(id, {
      branch: resolveBranch(user, branch),
      from,
      to,
    });
  }

  /** Same statement as an Excel file, to share with the partner. */
  @Get(':id/statement/excel')
  @RequirePermissions('partner.read')
  async statementExcel(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    const s = await this.partners.statement(id, {
      branch: resolveBranch(user, branch),
      from,
      to,
    });
    const rows = [
      {
        date: null,
        entryNo: '',
        branch: '',
        type: 'Opening balance',
        description: '',
        credit: null,
        debit: null,
        balance: s.openingBalance,
      },
      ...s.lines.map((l) => ({
        date: l.date,
        entryNo: l.entryNo,
        branch: (l.branch as unknown as { name?: string })?.name ?? '',
        type: l.type,
        description: l.description,
        credit: l.credit || null,
        debit: l.debit || null,
        balance: l.balance,
      })),
    ];
    const wb = newWorkbook();
    const ws = addSheet(
      wb,
      'Statement',
      [
        { header: 'Date', key: 'date', width: 13, format: DATE },
        { header: 'Entry No', key: 'entryNo', width: 13 },
        { header: 'Branch', key: 'branch', width: 16 },
        { header: 'Type', key: 'type', width: 15 },
        { header: 'Description', key: 'description', width: 40 },
        { header: 'In (+)', key: 'credit', width: 14, format: MONEY },
        { header: 'Out (−)', key: 'debit', width: 14, format: MONEY },
        { header: 'Balance', key: 'balance', width: 15, format: MONEY },
      ],
      rows,
    );
    const closing = ws.addRow({
      type: 'Closing balance',
      balance: s.closingBalance,
    });
    closing.font = { bold: true };
    const safeName = s.partner.name.replace(/[^a-z0-9]+/gi, '-');
    return toFile(wb, `partner-${safeName}-statement.xlsx`);
  }
}
