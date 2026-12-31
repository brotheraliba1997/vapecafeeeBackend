import { AttendanceService } from './attendance.service';
export declare class AttendanceExcelService {
    private readonly attendance;
    constructor(attendance: AttendanceService);
    template(): Promise<import("@nestjs/common").StreamableFile>;
    importPunches(file: Express.Multer.File | undefined, branch: string, userId: string, dryRun: boolean): Promise<{
        dryRun: boolean;
        punches: number;
        employeeIds: number;
    } | {
        received: number;
        saved: number;
        unknownIds: string[];
        dryRun: boolean;
        punches?: undefined;
        employeeIds?: undefined;
    }>;
    exportMonth(month: string, branch?: string): Promise<import("@nestjs/common").StreamableFile>;
}
