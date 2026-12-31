import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { SerialsService } from './serials.service';
import { CurrentUser, RequirePermissions } from '../auth/decorators';
import type { AuthUser } from '../auth/auth.types';
import { requireBranch, resolveBranch } from '../common/branch-scope';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';

class RegisterSerialsDto {
  @IsMongoId()
  product: string;

  /** Branch the pieces are in (branch-bound users: their own branch). */
  @IsOptional()
  @IsMongoId()
  branch?: string;

  /** Scanned serial numbers, one per piece. */
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(1000)
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  serials: string[];

  @IsOptional()
  @IsString()
  note?: string;
}

@Controller('serials')
export class SerialsController {
  constructor(private readonly serials: SerialsService) {}

  /** Register scanned pieces. Body: { product, branch?, serials: [...], note? } */
  @Post()
  @RequirePermissions('inventory.create')
  register(@Body() dto: RegisterSerialsDto, @CurrentUser() user: AuthUser) {
    return this.serials.register(
      dto.serials.map((serial) => ({
        product: dto.product,
        serial,
        note: dto.note,
      })),
      requireBranch(user, dto.branch),
      user.id,
    );
  }

  /** GET /serials?product=<id>&branch=<id>&status=in_stock&search=SN847 */
  @Get()
  @RequirePermissions('inventory.read')
  list(
    @CurrentUser() user: AuthUser,
    @Query('product') product?: string,
    @Query('branch') branch?: string,
    @Query('status') status?: string,
    @Query('search') search?: string,
  ) {
    return this.serials.list({
      product,
      branch: resolveBranch(user, branch),
      status,
      search,
    });
  }

  /** Warranty check: GET /serials/SN84720019 shows the product and who bought it. */
  @Get(':serial')
  @RequirePermissions('inventory.read')
  lookup(@Param('serial') serial: string) {
    return this.serials.lookup(serial);
  }

  /** Deletes a wrongly entered serial (only while unsold). */
  @Delete(':id')
  @HttpCode(204)
  @RequirePermissions('inventory.delete')
  remove(@Param('id', ParseObjectIdPipe) id: string) {
    return this.serials.remove(id);
  }
}
