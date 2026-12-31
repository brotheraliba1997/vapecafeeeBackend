"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var AdmsController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdmsController = void 0;
const common_1 = require("@nestjs/common");
const decorators_1 = require("../auth/decorators");
const attendance_setup_service_1 = require("./attendance-setup.service");
const attendance_service_1 = require("./attendance.service");
const attendance_schemas_1 = require("./schemas/attendance.schemas");
let AdmsController = AdmsController_1 = class AdmsController {
    setup;
    attendance;
    logger = new common_1.Logger(AdmsController_1.name);
    constructor(setup, attendance) {
        this.setup = setup;
        this.attendance = attendance;
    }
    async handshake(sn) {
        const device = await this.device(sn);
        return [
            `GET OPTION FROM: ${device.serialNumber}`,
            'ATTLOGStamp=None',
            'OPERLOGStamp=9999',
            'ATTPHOTOStamp=None',
            'ErrorDelay=30',
            'Delay=10',
            'TransTimes=00:00;14:05',
            'TransInterval=1',
            'TransFlag=TransData AttLog',
            `TimeZone=${Math.round(device.utcOffsetMinutes / 60)}`,
            'Realtime=1',
            'Encrypt=None',
        ].join('\n');
    }
    async upload(sn, table, body) {
        const device = await this.device(sn);
        if (table !== 'ATTLOG')
            return 'OK';
        const text = typeof body === 'string' ? body : '';
        const offsetMs = device.utcOffsetMinutes * 60 * 1000;
        const punches = [];
        for (const line of text.split(/\r?\n/)) {
            const [pin, when, state, verify] = line.split('\t');
            if (!pin?.trim() || !when)
                continue;
            const wall = Date.parse(when.trim().replace(' ', 'T') + 'Z');
            if (isNaN(wall))
                continue;
            punches.push({
                deviceUserId: pin.trim(),
                time: new Date(wall - offsetMs),
                state: state?.trim(),
                verifyMode: verify?.trim(),
            });
        }
        const result = await this.attendance.ingest(String(device.branch), punches, attendance_schemas_1.PunchSource.Device, { device: device._id });
        if (result.unknownIds.length) {
            this.logger.warn(`Machine ${device.serialNumber}: no employee with machine ID ${result.unknownIds.join(', ')}`);
        }
        const last = punches.reduce((m, p) => (!m || p.time > m ? p.time : m), undefined);
        if (last && (!device.lastPunchAt || last > device.lastPunchAt)) {
            device.lastPunchAt = last;
            await device.save();
        }
        return `OK: ${punches.length}`;
    }
    async getRequest(sn) {
        await this.device(sn);
        return 'OK';
    }
    async deviceCmd(sn) {
        await this.device(sn);
        return 'OK';
    }
    async device(sn) {
        const device = sn ? await this.setup.findActiveDeviceBySerial(sn) : null;
        if (!device) {
            this.logger.warn(`Unknown attendance machine "${sn ?? ''}" tried to connect`);
            throw new common_1.ForbiddenException('Unknown device');
        }
        device.lastSeenAt = new Date();
        await device.save();
        return device;
    }
};
exports.AdmsController = AdmsController;
__decorate([
    (0, common_1.Get)('cdata'),
    (0, common_1.Header)('Content-Type', 'text/plain'),
    __param(0, (0, common_1.Query)('SN')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdmsController.prototype, "handshake", null);
__decorate([
    (0, common_1.Post)('cdata'),
    (0, common_1.HttpCode)(200),
    (0, common_1.Header)('Content-Type', 'text/plain'),
    __param(0, (0, common_1.Query)('SN')),
    __param(1, (0, common_1.Query)('table')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], AdmsController.prototype, "upload", null);
__decorate([
    (0, common_1.Get)('getrequest'),
    (0, common_1.Header)('Content-Type', 'text/plain'),
    __param(0, (0, common_1.Query)('SN')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdmsController.prototype, "getRequest", null);
__decorate([
    (0, common_1.Post)('devicecmd'),
    (0, common_1.HttpCode)(200),
    (0, common_1.Header)('Content-Type', 'text/plain'),
    __param(0, (0, common_1.Query)('SN')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], AdmsController.prototype, "deviceCmd", null);
exports.AdmsController = AdmsController = AdmsController_1 = __decorate([
    (0, decorators_1.Public)(),
    (0, common_1.Controller)('iclock'),
    __metadata("design:paramtypes", [attendance_setup_service_1.AttendanceSetupService,
        attendance_service_1.AttendanceService])
], AdmsController);
//# sourceMappingURL=adms.controller.js.map