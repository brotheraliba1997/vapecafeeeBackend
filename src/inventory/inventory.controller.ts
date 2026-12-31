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
import { InventoryService } from './inventory.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { AdjustStockDto } from './dto/adjust-stock.dto';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { CurrentUser, RequirePermissions } from '../auth/decorators';
import type { AuthUser } from '../auth/auth.types';
import { requireBranch, resolveBranch } from '../common/branch-scope';

@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Post()
  @RequirePermissions('inventory.create')
  create(@Body() dto: CreateProductDto, @CurrentUser() user: AuthUser) {
    const branch = dto.openingStock
      ? requireBranch(user, dto.branch)
      : resolveBranch(user, dto.branch);
    return this.inventoryService.create(dto, branch);
  }

  /** GET /inventory?search=mint&category=<id>&branch=<id>&lowStock=true */
  @Get()
  @RequirePermissions('inventory.read')
  findAll(
    @CurrentUser() user: AuthUser,
    @Query('search') search?: string,
    @Query('category') category?: string,
    @Query('lowStock') lowStock?: string,
    @Query('branch') branch?: string,
  ) {
    return this.inventoryService.findAll({
      search,
      category,
      lowStock,
      branch: resolveBranch(user, branch),
    });
  }

  /** Stock short report: products at/below reorder level, grouped by branch. */
  @Get('low-stock')
  @RequirePermissions('stock.report')
  lowStock(@CurrentUser() user: AuthUser, @Query('branch') branch?: string) {
    return this.inventoryService.lowStock(resolveBranch(user, branch));
  }

  /** Scanner: GET /inventory/barcode/8901234567890?branch=<id> */
  @Get('barcode/:code')
  @RequirePermissions('inventory.read')
  findByBarcode(
    @Param('code') code: string,
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
  ) {
    return this.inventoryService.findByBarcode(
      code,
      resolveBranch(user, branch),
    );
  }

  @Get(':id')
  @RequirePermissions('inventory.read')
  findOne(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
  ) {
    return this.inventoryService.findOne(id, resolveBranch(user, branch));
  }

  @Patch(':id')
  @RequirePermissions('inventory.update')
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateProductDto,
  ) {
    return this.inventoryService.update(id, dto);
  }

  @Post(':id/adjust')
  @RequirePermissions('inventory.adjust')
  adjust(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: AdjustStockDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.inventoryService.adjust(
      id,
      requireBranch(user, dto.branch),
      dto.change,
    );
  }

  @Delete(':id')
  @HttpCode(204)
  @RequirePermissions('inventory.delete')
  remove(@Param('id', ParseObjectIdPipe) id: string) {
    return this.inventoryService.remove(id);
  }
}
