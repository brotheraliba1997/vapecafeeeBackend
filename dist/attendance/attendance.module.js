"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AttendanceModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const attendance_schemas_1 = require("./schemas/attendance.schemas");
const attendance_service_1 = require("./attendance.service");
const attendance_setup_service_1 = require("./attendance-setup.service");
const attendance_excel_service_1 = require("./attendance-excel.service");
const attendance_controller_1 = require("./attendance.controller");
const adms_controller_1 = require("./adms.controller");
const employee_schema_1 = require("../employees/schemas/employee.schema");
const leave_schema_1 = require("../leaves/schemas/leave.schema");
const branches_module_1 = require("../branches/branches.module");
let AttendanceModule = class AttendanceModule {
};
exports.AttendanceModule = AttendanceModule;
exports.AttendanceModule = AttendanceModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: attendance_schemas_1.Shift.name, schema: attendance_schemas_1.ShiftSchema },
                { name: attendance_schemas_1.Holiday.name, schema: attendance_schemas_1.HolidaySchema },
                { name: attendance_schemas_1.AttendanceDevice.name, schema: attendance_schemas_1.AttendanceDeviceSchema },
                { name: attendance_schemas_1.Punch.name, schema: attendance_schemas_1.PunchSchema },
                { name: attendance_schemas_1.Attendance.name, schema: attendance_schemas_1.AttendanceSchema },
                { name: employee_schema_1.Employee.name, schema: employee_schema_1.EmployeeSchema },
                { name: leave_schema_1.LeaveRequest.name, schema: leave_schema_1.LeaveRequestSchema },
                { name: leave_schema_1.LeaveType.name, schema: leave_schema_1.LeaveTypeSchema },
            ]),
            branches_module_1.BranchesModule,
        ],
        controllers: [attendance_controller_1.AttendanceController, adms_controller_1.AdmsController],
        providers: [
            attendance_service_1.AttendanceService,
            attendance_setup_service_1.AttendanceSetupService,
            attendance_excel_service_1.AttendanceExcelService,
        ],
        exports: [attendance_service_1.AttendanceService],
    })
], AttendanceModule);
//# sourceMappingURL=attendance.module.js.map