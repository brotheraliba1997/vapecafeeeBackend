import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { QueryFilter, Model } from 'mongoose';
import { Purchase, PurchaseDocument } from './schemas/purchase.schema';
import { CreatePurchaseDto } from './dto/create-purchase.dto';
import { UpdatePurchaseDto } from './dto/update-purchase.dto';
import { InventoryService } from '../inventory/inventory.service';
import { BranchesService } from '../branches/branches.service';
import { CounterService } from '../common/counter.service';
import { buildLineItems, round2 } from '../common/build-line-items';
import { dateRangeFilter } from '../common/date-range';
import { escapeRegex } from '../common/escape-regex';

/** `branch` limits every lookup to one branch; undefined = all branches. */
interface Scope {
  branch?: string;
}

@Injectable()
export class PurchaseService {
  constructor(
    @InjectModel(Purchase.name) private readonly purchaseModel: Model<Purchase>,
    private readonly inventory: InventoryService,
    private readonly branches: BranchesService,
    private readonly counter: CounterService,
  ) {}

  /** Records a purchase in `branch` and adds its quantities to stock there. */
  async create(
    dto: CreatePurchaseDto,
    branch: string,
    userId: string,
  ): Promise<PurchaseDocument> {
    await this.branches.findActiveOrFail(branch);
    const { lines, subtotal } = await buildLineItems(
      this.inventory,
      dto.items,
      'costPrice',
    );
    const discount = dto.discount ?? 0;
    if (discount > subtotal) {
      throw new BadRequestException('Discount cannot exceed the subtotal');
    }

    const purchaseNo = await this.counter.next('PUR');
    await this.inventory.increaseStock(branch, lines);
    try {
      const purchase = await this.purchaseModel.create({
        ...dto,
        branch,
        createdBy: userId,
        purchaseNo,
        items: lines,
        subtotal,
        discount,
        total: round2(subtotal - discount),
      });
      return this.findOne(purchase.id, {});
    } catch (err) {
      await this.inventory.decreaseStock(branch, lines);
      throw err;
    }
  }

  findAll(query: Scope & { from?: string; to?: string; supplier?: string }) {
    const filter: QueryFilter<Purchase> = { ...dateRangeFilter(query) };
    if (query.branch) filter.branch = query.branch;
    if (query.supplier) {
      filter.supplierName = new RegExp(escapeRegex(query.supplier), 'i');
    }
    return this.purchaseModel
      .find(filter)
      .populate('branch', 'name code')
      .populate('createdBy', 'name')
      .sort({ date: -1 })
      .exec();
  }

  private async getOwned(id: string, scope: Scope): Promise<PurchaseDocument> {
    const purchase = await this.purchaseModel.findById(id).exec();
    if (
      !purchase ||
      (scope.branch && String(purchase.branch) !== scope.branch)
    ) {
      throw new NotFoundException(`Purchase ${id} not found`);
    }
    return purchase;
  }

  async findOne(id: string, scope: Scope): Promise<PurchaseDocument> {
    const purchase = await this.getOwned(id, scope);
    await purchase.populate([
      { path: 'branch', select: 'name code' },
      { path: 'createdBy', select: 'name' },
    ]);
    return purchase;
  }

  async update(
    id: string,
    dto: UpdatePurchaseDto,
    scope: Scope,
  ): Promise<PurchaseDocument> {
    const purchase = await this.getOwned(id, scope);
    purchase.set(dto);
    await purchase.save();
    return this.findOne(id, scope);
  }

  /**
   * Deletes a purchase and removes its quantities from its branch. Fails if
   * that stock has already been sold or transferred.
   */
  async remove(id: string, scope: Scope): Promise<void> {
    const purchase = await this.getOwned(id, scope);
    await this.inventory.decreaseStock(purchase.branch, purchase.items);
    await purchase.deleteOne();
  }
}
