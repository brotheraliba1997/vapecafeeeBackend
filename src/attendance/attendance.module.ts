import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  Attendance,
  AttendanceDevice,
  AttendanceDeviceSchema,
  AttendanceSchema,
  Holiday,
  HolidaySchema,
  Punch,
  PunchSchema,
  Shift,
  ShiftSchema,
} from './schemas/attendance.schemas';
import { AttendanceService } from './attendance.service';
import { AttendanceSetupService } from './attendance-setup.service';
import { AttendanceExcelService } from './attendance-excel.service';
import { AttendanceController } from './attendance.controller';
import { AdmsController } from './adms.controller';
import { Employee, EmployeeSchema } from '../employees/schemas/employee.schema';
import {
  LeaveRequest,
  LeaveRequestSchema,
  LeaveType,
  LeaveTypeSchema,
} from '../leaves/schemas/leave.schema';
import { BranchesModule } from '../branches/branches.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Shift.name, schema: ShiftSchema },
      { name: Holiday.name, schema: HolidaySchema },
      { name: AttendanceDevice.name, schema: AttendanceDeviceSchema },
      { name: Punch.name, schema: PunchSchema },
      { name: Attendance.name, schema: AttendanceSchema },
      { name: Employee.name, schema: EmployeeSchema },
      { name: LeaveRequest.name, schema: LeaveRequestSchema },
      { name: LeaveType.name, schema: LeaveTypeSchema },
    ]),
    BranchesModule,
  ],
  controllers: [AttendanceController, AdmsController],
  providers: [
    AttendanceService,
    AttendanceSetupService,
    AttendanceExcelService,
  ],
  exports: [AttendanceService],
})
export class AttendanceModule {}
