import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { BranchesService } from './branches.service';
import {
  BranchFbrDto,
  CreateBranchDto,
  UpdateBranchDto,
} from './dto/branch.dto';
import { CurrentUser, RequirePermissions } from '../auth/decorators';
import type { AuthUser } from '../auth/auth.types';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';
import { resolveBranch } from '../common/branch-scope';

@Controller('branches')
export class BranchesController {
  constructor(private readonly branches: BranchesService) {}

  @Post()
  @RequirePermissions('branch.manage')
  create(@Body() dto: CreateBranchDto) {
    return this.branches.create(dto);
  }

  /** Branch-bound users only see their own branch. */
  @Get()
  findAll(@CurrentUser() user: AuthUser) {
    return this.branches.findAll(resolveBranch(user));
  }

  @Get(':id')
  findOne(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.branches.findOne(resolveBranch(user, id)!);
  }

  @Patch(':id')
  @RequirePermissions('branch.manage')
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateBranchDto,
  ) {
    return this.branches.update(id, dto);
  }

  /** Body: { fbrEnabled, fbrPosId?, fbrToken? } */
  @Patch(':id/fbr')
  @RequirePermissions('fbr.manage')
  setFbr(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: BranchFbrDto,
  ) {
    return this.branches.setFbr(id, dto);
  }

  /** Deactivates (does not delete) the branch. */
  @Delete(':id')
  @RequirePermissions('branch.manage')
  deactivate(@Param('id', ParseObjectIdPipe) id: string) {
    return this.branches.deactivate(id);
  }
}
