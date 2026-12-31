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
import { PurchaseService } from './purchase.service';
import { CreatePurchaseDto } from './dto/create-purchase.dto';
import { UpdatePurchaseDto } from './dto/update-purchase.dto';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { CurrentUser, RequirePermissions } from '../auth/decorators';
import type { AuthUser } from '../auth/auth.types';
import { requireBranch, resolveBranch } from '../common/branch-scope';

@Controller('purchases')
export class PurchaseController {
  constructor(private readonly purchaseService: PurchaseService) {}

  @Post()
  @RequirePermissions('purchase.create')
  create(@Body() dto: CreatePurchaseDto, @CurrentUser() user: AuthUser) {
    return this.purchaseService.create(
      dto,
      requireBranch(user, dto.branch),
      user.id,
    );
  }

  /** GET /purchases?branch=<id>&from=2026-12-01&to=2026-12-31&supplier=ali */
  @Get()
  @RequirePermissions('purchase.read')
  findAll(
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('supplier') supplier?: string,
  ) {
    return this.purchaseService.findAll({
      branch: resolveBranch(user, branch),
      from,
      to,
      supplier,
    });
  }

  @Get(':id')
  @RequirePermissions('purchase.read')
  findOne(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.purchaseService.findOne(id, { branch: resolveBranch(user) });
  }

  @Patch(':id')
  @RequirePermissions('purchase.update')
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdatePurchaseDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.purchaseService.update(id, dto, {
      branch: resolveBranch(user),
    });
  }

  @Delete(':id')
  @HttpCode(204)
  @RequirePermissions('purchase.delete')
  remove(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.purchaseService.remove(id, { branch: resolveBranch(user) });
  }
}
