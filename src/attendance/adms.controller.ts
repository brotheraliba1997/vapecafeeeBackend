import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Header,
  HttpCode,
  Logger,
  Post,
  Query,
} from '@nestjs/common';
import { Public } from '../auth/decorators';
import { AttendanceSetupService } from './attendance-setup.service';
import { AttendanceService, IncomingPunch } from './attendance.service';
import { PunchSource } from './schemas/attendance.schemas';

/**
 * Push protocol ("ADMS" / "Cloud Server") used by ZKTeco and compatible
 * attendance machines. On the machine: Comm. > Cloud Server Setting >
 * server address = this API's host, port = its port. The machine is
 * identified by its serial number, which must be added under
 * /attendance/devices first.
 */
@Public()
@Controller('iclock')
export class AdmsController {
  private readonly logger = new Logger(AdmsController.name);

  constructor(
    private readonly setup: AttendanceSetupService,
    private readonly attendance: AttendanceService,
  ) {}

  /** Handshake: the machine asks for its settings. */
  @Get('cdata')
  @Header('Content-Type', 'text/plain')
  async handshake(@Query('SN') sn?: string) {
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

  /**
   * The machine uploads data. table=ATTLOG lines look like
   * "7\t2026-12-28 09:58:11\t0\t1\t0\t0" (user ID, time, state, verify mode).
   */
  @Post('cdata')
  @HttpCode(200)
  @Header('Content-Type', 'text/plain')
  async upload(
    @Query('SN') sn?: string,
    @Query('table') table?: string,
    @Body() body?: unknown,
  ) {
    const device = await this.device(sn);
    if (table !== 'ATTLOG') return 'OK';
    const text = typeof body === 'string' ? body : '';
    const offsetMs = device.utcOffsetMinutes * 60 * 1000;
    const punches: IncomingPunch[] = [];
    for (const line of text.split(/\r?\n/)) {
      const [pin, when, state, verify] = line.split('\t');
      if (!pin?.trim() || !when) continue;
      const wall = Date.parse(when.trim().replace(' ', 'T') + 'Z');
      if (isNaN(wall)) continue;
      punches.push({
        deviceUserId: pin.trim(),
        time: new Date(wall - offsetMs),
        state: state?.trim(),
        verifyMode: verify?.trim(),
      });
    }
    const result = await this.attendance.ingest(
      String(device.branch),
      punches,
      PunchSource.Device,
      { device: device._id },
    );
    if (result.unknownIds.length) {
      this.logger.warn(
        `Machine ${device.serialNumber}: no employee with machine ID ${result.unknownIds.join(', ')}`,
      );
    }
    const last = punches.reduce<Date | undefined>(
      (m, p) => (!m || p.time > m ? p.time : m),
      undefined,
    );
    if (last && (!device.lastPunchAt || last > device.lastPunchAt)) {
      device.lastPunchAt = last;
      await device.save();
    }
    return `OK: ${punches.length}`;
  }

  /** The machine polls for commands; we never send any. */
  @Get('getrequest')
  @Header('Content-Type', 'text/plain')
  async getRequest(@Query('SN') sn?: string) {
    await this.device(sn);
    return 'OK';
  }

  @Post('devicecmd')
  @HttpCode(200)
  @Header('Content-Type', 'text/plain')
  async deviceCmd(@Query('SN') sn?: string) {
    await this.device(sn);
    return 'OK';
  }

  /** Registered, active machine; records that it was seen. */
  private async device(sn?: string) {
    const device = sn ? await this.setup.findActiveDeviceBySerial(sn) : null;
    if (!device) {
      this.logger.warn(
        `Unknown attendance machine "${sn ?? ''}" tried to connect`,
      );
      throw new ForbiddenException('Unknown device');
    }
    device.lastSeenAt = new Date();
    await device.save();
    return device;
  }
}
