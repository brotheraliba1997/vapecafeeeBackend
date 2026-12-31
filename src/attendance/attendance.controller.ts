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
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AttendanceService } from './attendance.service';
import { AttendanceSetupService } from './attendance-setup.service';
import { AttendanceExcelService } from './attendance-excel.service';
import {
  CreateDeviceDto,
  CreateHolidayDto,
  CreateShiftDto,
  ManualAttendanceDto,
  ManualPunchDto,
  ProcessDto,
  UpdateAttendanceDto,
  UpdateDeviceDto,
  UpdateHolidayDto,
  UpdateShiftDto,
} from './dto/attendance.dto';
import { CurrentUser, RequirePermissions } from '../auth/decorators';
import type { AuthUser } from '../auth/auth.types';
import { requireBranch, resolveBranch } from '../common/branch-scope';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';

const upload = FileInterceptor('file', {
  limits: { fileSize: 5 * 1024 * 1024 },
});

@Controller('attendance')
export class AttendanceController {
  constructor(
    private readonly attendance: AttendanceService,
    private readonly setup: AttendanceSetupService,
    private readonly excel: AttendanceExcelService,
  ) {}

  // ======================= Shifts =======================

  /** Body: { name, startTime: "10:00", endTime: "22:00", graceMinutes?, ... } */
  @Post('shifts')
  @RequirePermissions('attendance.manage')
  createShift(@Body() dto: CreateShiftDto) {
    return this.setup.createShift(dto);
  }

  @Get('shifts')
  @RequirePermissions('attendance.read')
  findShifts() {
    return this.setup.findShifts();
  }

  @Get('shifts/:id')
  @RequirePermissions('attendance.read')
  findShift(@Param('id', ParseObjectIdPipe) id: string) {
    return this.setup.findShift(id);
  }

  @Patch('shifts/:id')
  @RequirePermissions('attendance.manage')
  updateShift(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateShiftDto,
  ) {
    return this.setup.updateShift(id, dto);
  }

  @Delete('shifts/:id')
  @HttpCode(204)
  @RequirePermissions('attendance.manage')
  removeShift(@Param('id', ParseObjectIdPipe) id: string) {
    return this.setup.removeShift(id);
  }

  // ======================= Holidays =======================

  /** Body: { date: "2026-08-14", name: "Independence Day", branch? } */
  @Post('holidays')
  @RequirePermissions('attendance.manage')
  createHoliday(@Body() dto: CreateHolidayDto) {
    return this.setup.createHoliday(dto);
  }

  /** GET /attendance/holidays?year=2026&branch=<id> */
  @Get('holidays')
  @RequirePermissions('attendance.read')
  findHolidays(
    @CurrentUser() user: AuthUser,
    @Query('year') year?: string,
    @Query('branch') branch?: string,
  ) {
    return this.setup.findHolidays({
      year,
      branch: resolveBranch(user, branch),
    });
  }

  @Patch('holidays/:id')
  @RequirePermissions('attendance.manage')
  updateHoliday(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateHolidayDto,
  ) {
    return this.setup.updateHoliday(id, dto);
  }

  @Delete('holidays/:id')
  @HttpCode(204)
  @RequirePermissions('attendance.manage')
  async removeHoliday(@Param('id', ParseObjectIdPipe) id: string) {
    await this.setup.removeHoliday(id);
  }

  // ======================= Machines =======================

  /** Body: { name, serialNumber, branch?, utcOffsetMinutes? } */
  @Post('devices')
  @RequirePermissions('attendance.device')
  createDevice(@Body() dto: CreateDeviceDto, @CurrentUser() user: AuthUser) {
    return this.setup.createDevice(dto, requireBranch(user, dto.branch));
  }

  @Get('devices')
  @RequirePermissions('attendance.read')
  findDevices(@CurrentUser() user: AuthUser, @Query('branch') branch?: string) {
    return this.setup.findDevices(resolveBranch(user, branch));
  }

  @Get('devices/:id')
  @RequirePermissions('attendance.read')
  findDevice(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.setup.findDevice(id, resolveBranch(user));
  }

  @Patch('devices/:id')
  @RequirePermissions('attendance.device')
  updateDevice(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateDeviceDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.setup.updateDevice(id, dto, resolveBranch(user));
  }

  @Delete('devices/:id')
  @HttpCode(204)
  @RequirePermissions('attendance.device')
  removeDevice(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.setup.removeDevice(id, resolveBranch(user));
  }

  // ======================= Punches =======================

  /** Punch by hand. Body: { employee, time: "2026-12-28T10:05:00+05:00", note? } */
  @Post('punches')
  @RequirePermissions('attendance.manage')
  manualPunch(@Body() dto: ManualPunchDto, @CurrentUser() user: AuthUser) {
    return this.attendance.manualPunch(dto, user.id, {
      branch: resolveBranch(user),
    });
  }

  /** GET /attendance/punches?employee=<id>&from=2026-12-01&to=2026-12-31 */
  @Get('punches')
  @RequirePermissions('attendance.read')
  findPunches(
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
    @Query('employee') employee?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
  ) {
    return this.attendance.findPunches({
      branch: resolveBranch(user, branch),
      employee,
      from,
      to,
    });
  }

  @Delete('punches/:id')
  @HttpCode(204)
  @RequirePermissions('attendance.manage')
  removePunch(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.attendance.removePunch(id, { branch: resolveBranch(user) });
  }

  // ======================= Excel =======================

  @Get('excel/template')
  @RequirePermissions('attendance.read')
  template() {
    return this.excel.template();
  }

  /** Punches exported from the machine. ?branch=<id>&dryRun=true */
  @Post('excel/import')
  @RequirePermissions('attendance.manage')
  @UseInterceptors(upload)
  importPunches(
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
    @Query('dryRun') dryRun?: string,
  ) {
    return this.excel.importPunches(
      file,
      requireBranch(user, branch),
      user.id,
      dryRun === 'true',
    );
  }

  /** GET /attendance/excel/report?month=2026-12&branch=<id> */
  @Get('excel/report')
  @RequirePermissions('attendance.read')
  report(
    @CurrentUser() user: AuthUser,
    @Query('month') month: string,
    @Query('branch') branch?: string,
  ) {
    return this.excel.exportMonth(month, resolveBranch(user, branch));
  }

  // ======================= Daily attendance =======================

  /** Re-works attendance from punches. Body: { from, to, branch?, employee? } */
  @Post('process')
  @RequirePermissions('attendance.manage')
  process(@Body() dto: ProcessDto, @CurrentUser() user: AuthUser) {
    return this.attendance.process({
      ...dto,
      branch: resolveBranch(user, dto.branch),
    });
  }

  /** GET /attendance/summary?month=2026-12&branch=<id>&employee=<id> */
  @Get('summary')
  @RequirePermissions('attendance.read')
  summary(
    @CurrentUser() user: AuthUser,
    @Query('month') month: string,
    @Query('branch') branch?: string,
    @Query('employee') employee?: string,
  ) {
    return this.attendance.summary(month, {
      branch: resolveBranch(user, branch),
      employee,
    });
  }

  /** GET /attendance?from=2026-12-01&to=2026-12-31&employee=&status=absent */
  @Get()
  @RequirePermissions('attendance.read')
  findAll(
    @CurrentUser() user: AuthUser,
    @Query('branch') branch?: string,
    @Query('employee') employee?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('date') date?: string,
    @Query('status') status?: string,
  ) {
    return this.attendance.findAll({
      branch: resolveBranch(user, branch),
      employee,
      from: date ?? from,
      to: date ?? to,
      status,
    });
  }

  /** Set a day by hand. Body: { employee, date, status, checkIn?, checkOut?, note? } */
  @Post()
  @RequirePermissions('attendance.manage')
  setManual(@Body() dto: ManualAttendanceDto, @CurrentUser() user: AuthUser) {
    return this.attendance.setManual(dto, user.id, {
      branch: resolveBranch(user),
    });
  }

  @Get(':id')
  @RequirePermissions('attendance.read')
  findOne(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.attendance.findOne(id, { branch: resolveBranch(user) });
  }

  @Patch(':id')
  @RequirePermissions('attendance.manage')
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateAttendanceDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.attendance.update(id, dto, user.id, {
      branch: resolveBranch(user),
    });
  }

  /** Undo a manual change: the day is worked out from punches again. */
  @Delete(':id')
  @RequirePermissions('attendance.manage')
  reset(
    @Param('id', ParseObjectIdPipe) id: string,
    @CurrentUser() user: AuthUser,
  ) {
    return this.attendance.reset(id, { branch: resolveBranch(user) });
  }
}
