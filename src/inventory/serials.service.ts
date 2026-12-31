import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model, QueryFilter, Types } from 'mongoose';
import {
  SerialStatus,
  SerialUnit,
  SerialUnitDocument,
} from './schemas/serial.schema';
import { Product } from './schemas/product.schema';
import { BranchesService } from '../branches/branches.service';
import { escapeRegex } from '../common/escape-regex';

type Id = string | Types.ObjectId;

/** Serials are compared trimmed and upper-cased. */
export const normaliseSerial = (s: string) => s.trim().toUpperCase();

/** A sale line as far as serial checks are concerned. */
export interface SerialLine {
  product: Id;
  productName: string;
  quantity: number;
  serials?: string[];
}

export interface NewSerial {
  product: Id;
  serial: string;
  note?: string;
}

@Injectable()
export class SerialsService {
  constructor(
    @InjectModel(SerialUnit.name)
    private readonly serialModel: Model<SerialUnit>,
    @InjectModel(Product.name) private readonly productModel: Model<Product>,
    private readonly branches: BranchesService,
  ) {}

  /** Which of these serials are already registered (normalised values). */
  async findExisting(serials: string[]): Promise<Set<string>> {
    const rows = await this.serialModel
      .find({ serial: { $in: serials.map(normaliseSerial) } })
      .select('serial')
      .exec();
    return new Set(rows.map((r) => r.serial));
  }

  /**
   * Registers pieces in `branch`. All-or-nothing: fails if any serial is
   * repeated or already registered. Their products switch to serial
   * tracking, so the POS will ask for a serial when selling them.
   */
  async register(
    rows: NewSerial[],
    branch: string,
    userId: string,
  ): Promise<{ added: number; products: number }> {
    if (!rows.length) throw new BadRequestException('No serial numbers given');
    await this.branches.findActiveOrFail(branch);

    const seen = new Set<string>();
    for (const r of rows) {
      const s = normaliseSerial(r.serial);
      if (!s) throw new BadRequestException('A serial number is empty');
      if (seen.has(s)) {
        throw new BadRequestException(`Serial "${s}" is repeated`);
      }
      seen.add(s);
    }
    const productIds = [...new Set(rows.map((r) => String(r.product)))];
    const found = await this.productModel
      .countDocuments({ _id: { $in: productIds } })
      .exec();
    if (found !== productIds.length) {
      throw new NotFoundException('One or more products were not found');
    }
    const existing = await this.findExisting([...seen]);
    if (existing.size) {
      throw new ConflictException(
        `Already registered: ${[...existing].slice(0, 20).join(', ')}`,
      );
    }

    try {
      await this.serialModel.insertMany(
        rows.map((r) => ({
          serial: normaliseSerial(r.serial),
          product: r.product,
          branch,
          note: r.note,
          addedBy: userId,
        })),
        { ordered: true },
      );
    } catch (err) {
      if ((err as { code?: number })?.code === 11000) {
        throw new ConflictException(
          'A serial number was registered by someone else at the same time; try again',
        );
      }
      throw err;
    }
    await this.productModel
      .updateMany({ _id: { $in: productIds } }, { trackSerial: true })
      .exec();
    return { added: rows.length, products: productIds.length };
  }

  /** GET /serials?product=&branch=&status=in_stock&search= */
  list(query: {
    product?: string;
    branch?: string;
    status?: string;
    search?: string;
  }) {
    const filter: QueryFilter<SerialUnit> = {};
    if (query.product) {
      if (!isValidObjectId(query.product)) {
        throw new BadRequestException('"product" must be a product id');
      }
      filter.product = query.product;
    }
    if (query.branch) filter.branch = query.branch;
    if (query.status) {
      if (!Object.values(SerialStatus).includes(query.status as SerialStatus)) {
        throw new BadRequestException('"status" must be in_stock or sold');
      }
      filter.status = query.status as SerialStatus;
    }
    if (query.search) {
      filter.serial = new RegExp(escapeRegex(normaliseSerial(query.search)));
    }
    return this.serialModel
      .find(filter)
      .populate('product', 'name sku')
      .populate('branch', 'name code')
      .sort({ createdAt: -1 })
      .limit(1000)
      .exec();
  }

  /** Full history of one piece: product, branch, and the sale if sold. */
  async lookup(serial: string): Promise<SerialUnitDocument> {
    const unit = await this.serialModel
      .findOne({ serial: normaliseSerial(serial) })
      .populate('product', 'name sku brand salePrice')
      .populate('branch', 'name code')
      .populate('addedBy', 'name')
      .exec();
    if (!unit) throw new NotFoundException(`Serial "${serial}" not found`);
    return unit;
  }

  /** The unpopulated piece, or null (used by the scanner lookup). */
  findOne(serial: string) {
    return this.serialModel.findOne({ serial: normaliseSerial(serial) }).exec();
  }

  /** Removes a wrongly entered serial; sold pieces cannot be removed. */
  async remove(id: string): Promise<void> {
    const unit = await this.serialModel.findById(id).exec();
    if (!unit) throw new NotFoundException(`Serial ${id} not found`);
    if (unit.status === SerialStatus.Sold) {
      throw new BadRequestException(
        `"${unit.serial}" is sold (${unit.saleNo}); void that sale first`,
      );
    }
    await unit.deleteOne();
  }

  /**
   * Checks the serials on a sale before anything is saved, and returns them
   * normalised per line. A serial-tracked product needs exactly one
   * serial per unit; each must be registered for that product and unsold.
   */
  async validateForSale(lines: SerialLine[]): Promise<string[][]> {
    const products = await this.productModel
      .find({ _id: { $in: lines.map((l) => l.product) } })
      .select('trackSerial')
      .exec();
    const tracked = new Set(
      products.filter((p) => p.trackSerial).map((p) => p.id),
    );

    const all = new Set<string>();
    const perLine = lines.map((line) => {
      const serials = (line.serials ?? []).map(normaliseSerial).filter(Boolean);
      const isTracked = tracked.has(String(line.product));
      if (!isTracked && serials.length) {
        throw new BadRequestException(
          `"${line.productName}" does not use serial numbers; remove them from this line`,
        );
      }
      if (isTracked && serials.length !== line.quantity) {
        throw new BadRequestException(
          `"${line.productName}": scan ${line.quantity} serial number(s), one per piece (got ${serials.length})`,
        );
      }
      for (const s of serials) {
        if (all.has(s)) {
          throw new BadRequestException(`Serial "${s}" is scanned twice`);
        }
        all.add(s);
      }
      return serials;
    });
    if (!all.size) return perLine;

    const units = await this.serialModel
      .find({ serial: { $in: [...all] } })
      .exec();
    const bySerial = new Map(units.map((u) => [u.serial, u]));
    lines.forEach((line, i) => {
      for (const s of perLine[i]) {
        const u = bySerial.get(s);
        if (!u) {
          throw new BadRequestException(
            `Serial "${s}" is not registered; add it first (Excel or POST /serials)`,
          );
        }
        if (String(u.product) !== String(line.product)) {
          throw new BadRequestException(
            `Serial "${s}" belongs to another product, not "${line.productName}"`,
          );
        }
        if (u.status === SerialStatus.Sold) {
          throw new BadRequestException(
            `Serial "${s}" is already sold (${u.saleNo})`,
          );
        }
      }
    });
    return perLine;
  }

  /**
   * Marks the serials sold on `sale`. Atomic per piece; if one was sold
   * meanwhile, the ones already marked are released and it throws.
   */
  async markSold(
    serials: string[],
    sale: {
      _id: Types.ObjectId;
      saleNo: string;
      branch: Id;
      date: Date;
      customerName?: string;
      customerPhone?: string;
    },
  ): Promise<void> {
    const done: string[] = [];
    for (const serial of serials) {
      const res = await this.serialModel
        .updateOne(
          { serial, status: SerialStatus.InStock },
          {
            $set: {
              status: SerialStatus.Sold,
              sale: sale._id,
              saleNo: sale.saleNo,
              branch: sale.branch,
              soldAt: sale.date,
              customerName: sale.customerName ?? null,
              customerPhone: sale.customerPhone ?? null,
            },
          },
        )
        .exec();
      if (res.modifiedCount === 0) {
        await this.releaseSerials(done);
        throw new ConflictException(
          `Serial "${serial}" was just sold on another counter`,
        );
      }
      done.push(serial);
    }
  }

  /** Puts a voided sale's pieces back in stock. */
  async releaseSale(saleId: Id): Promise<void> {
    await this.serialModel
      .updateMany({ sale: saleId }, { $set: this.inStockFields() })
      .exec();
  }

  private async releaseSerials(serials: string[]): Promise<void> {
    if (!serials.length) return;
    await this.serialModel
      .updateMany({ serial: { $in: serials } }, { $set: this.inStockFields() })
      .exec();
  }

  private inStockFields() {
    return {
      status: SerialStatus.InStock,
      sale: null,
      saleNo: null,
      soldAt: null,
      customerName: null,
      customerPhone: null,
    };
  }
}
