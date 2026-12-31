import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, QueryFilter } from 'mongoose';
import { AttendanceDevice, Holiday, Shift } from './schemas/attendance.schemas';
import {
  CreateDeviceDto,
  CreateHolidayDto,
  CreateShiftDto,
  UpdateDeviceDto,
  UpdateHolidayDto,
  UpdateShiftDto,
} from './dto/attendance.dto';
import { Employee } from '../employees/schemas/employee.schema';
import { BranchesService } from '../branches/branches.service';

/** Shifts, holidays and attendance machines. */
@Injectable()
export class AttendanceSetupService {
  constructor(
    @InjectModel(Shift.name) private readonly shiftModel: Model<Shift>,
    @InjectModel(Holiday.name) private readonly holidayModel: Model<Holiday>,
    @InjectModel(AttendanceDevice.name)
    private readonly deviceModel: Model<AttendanceDevice>,
    @InjectModel(Employee.name)
    private readonly employeeModel: Model<Employee>,
    private readonly branches: BranchesService,
  ) {}

  // ---------- Shifts ----------

  async createShift(dto: CreateShiftDto) {
    try {
      return await this.shiftModel.create(dto);
    } catch (err) {
      throw duplicate(err, 'A shift with this name already exists');
    }
  }

  findShifts() {
    return this.shiftModel.find().sort({ name: 1 }).exec();
  }

  async findShift(id: string) {
    const s = await this.shiftModel.findById(id).exec();
    if (!s) throw new NotFoundException(`Shift ${id} not found`);
    return s;
  }

  async updateShift(id: string, dto: UpdateShiftDto) {
    const s = await this.findShift(id);
    s.set(dto);
    try {
      return await s.save();
    } catch (err) {
      throw duplicate(err, 'A shift with this name already exists');
    }
  }

  async removeShift(id: string) {
    const used = await this.employeeModel.countDocuments({ shift: id }).exec();
    if (used) {
      throw new BadRequestException(
        `${used} employee(s) use this shift; move them to another shift or deactivate it`,
      );
    }
    const res = await this.shiftModel.findByIdAndDelete(id).exec();
    if (!res) throw new NotFoundException(`Shift ${id} not found`);
  }

  // ---------- Holidays ----------

  async createHoliday(dto: CreateHolidayDto) {
    if (dto.branch) await this.branches.findOne(dto.branch);
    try {
      return await this.holidayModel.create({
        ...dto,
        branch: dto.branch ?? null,
      });
    } catch (err) {
      throw duplicate(err, 'There is already a holiday on this date');
    }
  }

  /** GET /attendance/holidays?year=2026&branch=<id> */
  findHolidays(query: { year?: string; branch?: string }) {
    const filter: QueryFilter<Holiday> = {};
    if (query.year) {
      if (!/^\d{4}$/.test(query.year)) {
        throw new BadRequestException('"year" must look like 2026');
      }
      filter.date = {
        $gte: `${query.year}-01-01`,
        $lte: `${query.year}-12-31`,
      };
    }
    if (query.branch) filter.$or = [{ branch: null }, { branch: query.branch }];
    return this.holidayModel
      .find(filter)
      .populate('branch', 'name code')
      .sort({ date: 1 })
      .exec();
  }

  async updateHoliday(id: string, dto: UpdateHolidayDto) {
    const h = await this.holidayModel.findById(id).exec();
    if (!h) throw new NotFoundException(`Holiday ${id} not found`);
    if (dto.branch) await this.branches.findOne(dto.branch);
    h.set(dto);
    try {
      return await h.save();
    } catch (err) {
      throw duplicate(err, 'There is already a holiday on this date');
    }
  }

  async removeHoliday(id: string) {
    const res = await this.holidayModel.findByIdAndDelete(id).exec();
    if (!res) throw new NotFoundException(`Holiday ${id} not found`);
    return res;
  }

  /** Holidays between two days that apply to a branch: date -> name. */
  async holidayMap(
    from: string,
    to: string,
    branch: string,
  ): Promise<Map<string, string>> {
    const rows = await this.holidayModel
      .find({
        date: { $gte: from, $lte: to },
        $or: [{ branch: null }, { branch }],
      })
      .exec();
    return new Map(rows.map((h) => [h.date, h.name]));
  }

  // ---------- Machines ----------

  async createDevice(dto: CreateDeviceDto, branch: string) {
    await this.branches.findActiveOrFail(branch);
    try {
      return await this.deviceModel.create({ ...dto, branch });
    } catch (err) {
      throw duplicate(err, 'A machine with this serial number already exists');
    }
  }

  findDevices(branch?: string) {
    return this.deviceModel
      .find(branch ? { branch } : {})
      .populate('branch', 'name code')
      .sort({ name: 1 })
      .exec();
  }

  async findDevice(id: string, branch?: string) {
    const d = await this.deviceModel.findById(id).exec();
    if (!d || (branch && String(d.branch) !== branch)) {
      throw new NotFoundException(`Machine ${id} not found`);
    }
    return d;
  }

  async updateDevice(id: string, dto: UpdateDeviceDto, branch?: string) {
    const d = await this.findDevice(id, branch);
    if (dto.branch) {
      if (branch && dto.branch !== branch) {
        throw new NotFoundException(`Branch ${dto.branch} not found`);
      }
      await this.branches.findActiveOrFail(dto.branch);
    }
    d.set(dto);
    try {
      return await d.save();
    } catch (err) {
      throw duplicate(err, 'A machine with this serial number already exists');
    }
  }

  async removeDevice(id: string, branch?: string) {
    const d = await this.findDevice(id, branch);
    await d.deleteOne();
  }

  /** Active machine by serial number (for the machine's own requests). */
  findActiveDeviceBySerial(serialNumber: string) {
    return this.deviceModel
      .findOne({ serialNumber: serialNumber.trim(), isActive: true })
      .exec();
  }
}

function duplicate(err: unknown, message: string): unknown {
  return (err as { code?: number })?.code === 11000
    ? new ConflictException(message)
    : err;
}
