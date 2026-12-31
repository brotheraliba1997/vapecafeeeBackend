import { AttendanceSetupService } from './attendance-setup.service';
import { AttendanceService } from './attendance.service';
export declare class AdmsController {
    private readonly setup;
    private readonly attendance;
    private readonly logger;
    constructor(setup: AttendanceSetupService, attendance: AttendanceService);
    handshake(sn?: string): Promise<string>;
    upload(sn?: string, table?: string, body?: unknown): Promise<string>;
    getRequest(sn?: string): Promise<string>;
    deviceCmd(sn?: string): Promise<string>;
    private device;
}
