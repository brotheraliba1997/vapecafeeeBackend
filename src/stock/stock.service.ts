import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  StockTransfer,
  StockTransferDocument,
} from './schemas/stock-transfer.schema';
import {
  CountItem,
  StockCount,
  StockCountDocument,
} from './schemas/stock-count.schema';
import { CreateStockCountDto, CreateTransferDto } from './dto/stock.dto';
import { InventoryService } from '../inventory/inventory.service';
import { BranchesService } from '../branches/branches.service';
import { CounterService } from '../common/counter.service';
import { dateRangeFilter } from '../common/date-range';
import { round2 } from '../common/build-line-items';

interface Scope {
  /** Limit to this branch (branch-bound user or ?branch=); undefined = all. */
  branch?: string;
}

@Injectable()
export class StockService {
  constructor(
    @InjectModel(StockTransfer.name)
    private readonly transferModel: Model<StockTransfer>,
    @InjectModel(StockCount.name)
    private readonly countModel: Model<StockCount>,
    private readonly inventory: InventoryService,
    private readonly branches: BranchesService,
    private readonly counter: CounterService,
  ) {}

  // ---------- Transfers ----------

  /** Moves stock: deducted from `fromBranch`, added to `toBranch`. */
  async createTransfer(
    dto: CreateTransferDto,
    fromBranch: string,
    userId: string,
  ): Promise<StockTransferDocument> {
    if (fromBranch === dto.toBranch) {
      throw new BadRequestException('From and to branch must be different');
    }
    await this.branches.findActiveOrFail(fromBranch);
    await this.branches.findActiveOrFail(dto.toBranch);
    const ids = dto.items.map((i) => i.product);
    if (new Set(ids).size !== ids.length) {
      throw new BadRequestException('Each product may appear only once');
    }
    const products = await this.inventory.findManyOrFail(ids);
    const items = dto.items.map((i) => {
      const p = products.get(i.product)!;
      return {
        product: p._id,
        productName: p.name,
        sku: p.sku,
        quantity: i.quantity,
      };
    });

    await this.inventory.decreaseStock(fromBranch, items);
    try {
      await this.inventory.increaseStock(dto.toBranch, items);
      return await this.transferModel.create({
        ...dto,
        transferNo: await this.counter.next('TRF'),
        fromBranch,
        items,
        createdBy: userId,
      });
    } catch (err) {
      await this.inventory.increaseStock(fromBranch, items);
      throw err;
    }
  }

  findTransfers(query: Scope & { from?: string; to?: string }) {
    const filter: Record<string, unknown> = { ...dateRangeFilter(query) };
    if (query.branch) {
      const b = new Types.ObjectId(query.branch);
      filter.$or = [{ fromBranch: b }, { toBranch: b }];
    }
    return this.transferModel
      .find(filter)
      .populate('fromBranch', 'name code')
      .populate('toBranch', 'name code')
      .populate('createdBy', 'name')
      .sort({ date: -1 })
      .exec();
  }

  async findTransfer(id: string, scope: Scope): Promise<StockTransferDocument> {
    const t = await this.transferModel.findById(id).exec();
    const visible =
      t &&
      (!scope.branch ||
        String(t.fromBranch) === scope.branch ||
        String(t.toBranch) === scope.branch);
    if (!visible) throw new NotFoundException(`Transfer ${id} not found`);
    await t.populate([
      { path: 'fromBranch', select: 'name code' },
      { path: 'toBranch', select: 'name code' },
      { path: 'createdBy', select: 'name' },
    ]);
    return t;
  }

  /** Cancels a transfer: stock goes back. Fails if the receiving branch already used it. */
  async cancelTransfer(id: string, scope: Scope): Promise<void> {
    const t = await this.transferModel.findById(id).exec();
    if (!t || (scope.branch && String(t.fromBranch) !== scope.branch)) {
      throw new NotFoundException(`Transfer ${id} not found`);
    }
    await this.inventory.decreaseStock(t.toBranch, t.items);
    await this.inventory.increaseStock(t.fromBranch, t.items);
    await t.deleteOne();
  }

  // ---------- Stock counts (shortage) ----------

  /**
   * Records a physical count: each counted product's stock is set to the
   * counted quantity, and the difference is stored as shortage/excess.
   */
  async createCount(
    dto: CreateStockCountDto,
    branch: string,
    userId: string,
  ): Promise<StockCountDocument> {
    await this.branches.findActiveOrFail(branch);
    const ids = dto.items.map((i) => i.product);
    if (new Set(ids).size !== ids.length) {
      throw new BadRequestException('Each product may appear only once');
    }
    const products = await this.inventory.findManyOrFail(ids);
    const countNo = await this.counter.next('CNT');

    const items: CountItem[] = [];
    for (const i of dto.items) {
      const p = products.get(i.product)!;
      const systemQty = await this.inventory.setQuantity(
        branch,
        p._id,
        i.countedQty,
      );
      const difference = i.countedQty - systemQty;
      items.push({
        product: p._id,
        productName: p.name,
        sku: p.sku,
        systemQty,
        countedQty: i.countedQty,
        difference,
        costPrice: p.costPrice,
        valueDifference: round2(difference * p.costPrice),
      });
    }

    const shortages = items.filter((i) => i.difference < 0);
    return this.countModel.create({
      ...dto,
      countNo,
      branch,
      items,
      shortageUnits: shortages.reduce((s, i) => s - i.difference, 0),
      shortageValue: round2(
        shortages.reduce((s, i) => s - i.valueDifference, 0),
      ),
      excessUnits: items
        .filter((i) => i.difference > 0)
        .reduce((s, i) => s + i.difference, 0),
      createdBy: userId,
    });
  }

  findCounts(query: Scope & { from?: string; to?: string }) {
    const filter: Record<string, unknown> = { ...dateRangeFilter(query) };
    if (query.branch) filter.branch = new Types.ObjectId(query.branch);
    return this.countModel
      .find(filter)
      .populate('branch', 'name code')
      .populate('createdBy', 'name')
      .sort({ date: -1 })
      .exec();
  }

  async findCount(id: string, scope: Scope): Promise<StockCountDocument> {
    const c = await this.countModel.findById(id).exec();
    if (!c || (scope.branch && String(c.branch) !== scope.branch)) {
      throw new NotFoundException(`Stock count ${id} not found`);
    }
    await c.populate([
      { path: 'branch', select: 'name code' },
      { path: 'createdBy', select: 'name' },
    ]);
    return c;
  }

  /** Total shortage per branch for a date range. */
  shortageSummary(query: Scope & { from?: string; to?: string }) {
    const match: Record<string, unknown> = { ...dateRangeFilter(query) };
    if (query.branch) match.branch = new Types.ObjectId(query.branch);
    return this.countModel
      .aggregate([
        { $match: match },
        {
          $group: {
            _id: '$branch',
            counts: { $sum: 1 },
            shortageUnits: { $sum: '$shortageUnits' },
            shortageValue: { $sum: '$shortageValue' },
            excessUnits: { $sum: '$excessUnits' },
          },
        },
        {
          $lookup: {
            from: 'branches',
            localField: '_id',
            foreignField: '_id',
            pipeline: [{ $project: { name: 1, code: 1 } }],
            as: 'branch',
          },
        },
        { $unwind: '$branch' },
        { $project: { _id: 0 } },
        { $sort: { shortageValue: -1 } },
      ])
      .exec();
  }
}
