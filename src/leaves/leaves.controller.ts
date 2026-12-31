import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { LeavesService } from './leaves.service';
import {
  ApplyLeaveDto,
  CreateLeaveTypeDto,
  ReviewLeaveDto,
  UpdateLeaveTypeDto,
} from './dto/leave.dto';
import { CurrentUser, RequirePermissions } from '../auth/decorators';
import type { AuthUser } from '../auth/auth.types';
import { hasPermission } from '../auth/has-permission';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';

@Controller('leaves')
export class LeavesController {
  constructor(private readonly leaves: LeavesService) {}

  // ----- Leave types -----

  @Post('types')
  @RequirePermissions('leave.manage')
  createType(@Body() dto: CreateLeaveTypeDto) {
    return this.leaves.createType(dto);
  }

  /** Any logged-in user can see leave types (needed to apply). */
  @Get('types')
  findTypes() {
    return this.leaves.findTypes();
  }

  @Patch('types/:id')
  @RequirePermissions('leave.manage')
  updateType(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateLeaveTypeDto,
  ) {
    return this.leaves.updateType(id, dto);
  }

  // ----- Requests -----

  @Post()
  @RequirePermissions('leave.apply')
  apply(@Body() dto: ApplyLeaveDto, @CurrentUser() user: AuthUser) {
    return this.leaves.apply(dto, user, hasPermission(user, 'leave.manage'));
  }

  /**
   * GET /leaves?status=pending&employee=<id>&branch=<id>&year=2026
   * Without leave.read, returns only your own leaves.
   */
  @Get()
  findAll(
    @CurrentUser() user: AuthUser,
    @Query('status') status?: string,
    @Query('employee') employee?: string,
    @Query('branch') branch?: string,
    @Query('year') year?: string,
  ) {
    return this.leaves.findAll(
      { status, employee, branch, year },
      user,
      hasPermission(user, 'leave.read'),
    );
  }

  /** GET /leaves/balance?employee=<id>&year=2026 (omit employee for yourself) */
  @Get('balance')
  balance(
    @CurrentUser() user: AuthUser,
    @Query('employee') employee?: string,
    @Query('year', new ParseIntPipe({ optional: true })) year?: number,
  ) {
    return this.leaves.balance(
      employee,
      year ?? new Date().getUTCFullYear(),
      user,
      hasPermission(user, 'leave.read'),
    );
  }

  @Get(':id')
  findOne(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.leaves.findOne(id, user, hasPermission(user, 'leave.read'));
  }

  /** Body: { "status": "approved" | "rejected", "note": "..." } */
  @Patch(':id/review')
  @RequirePermissions('leave.manage')
  review(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: ReviewLeaveDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.leaves.review(id, dto, user);
  }

  @Patch(':id/cancel')
  cancel(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.leaves.cancel(id, user, hasPermission(user, 'leave.manage'));
  }
}
