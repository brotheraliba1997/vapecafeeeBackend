import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model, PipelineStage, Types } from 'mongoose';
import { Product, ProductDocument } from './schemas/product.schema';
import { Stock } from './schemas/stock.schema';
import { SerialStatus, SerialUnit } from './schemas/serial.schema';
import { normaliseSerial } from './serials.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { escapeRegex } from '../common/escape-regex';
import { CategoriesService } from '../categories/categories.service';
import { BranchesService } from '../branches/branches.service';

type Id = string | Types.ObjectId;

export interface StockChange {
  product: Id;
  quantity: number;
}

/** One validated row of a product import sheet. */
export interface ImportProductRow {
  sku: string;
  name: string;
  category?: Types.ObjectId;
  brand?: string;
  barcode?: string;
  costPrice: number;
  salePrice: number;
  reorderLevel?: number;
  openingStock?: number;
}

export interface ProductQuery {
  search?: string;
  category?: string;
  lowStock?: string;
  /** Show stock for this branch only; omitted = all branches. */
  branch?: string;
}

/** A product as returned by the API, with its stock attached. */
export interface ProductWithStock {
  _id: Types.ObjectId;
  name: string;
  sku: string;
  reorderLevel: number;
  costPrice: number;
  salePrice: number;
  /** Total units (in the requested branch, or across all branches). */
  quantity: number;
  stock: { branch: { _id: Types.ObjectId; name: string }; quantity: number }[];
  [key: string]: unknown;
}

const oid = (id: Id) => new Types.ObjectId(String(id));

@Injectable()
export class InventoryService {
  constructor(
    @InjectModel(Product.name) private readonly productModel: Model<Product>,
    @InjectModel(Stock.name) private readonly stockModel: Model<Stock>,
    @InjectModel(SerialUnit.name)
    private readonly serialModel: Model<SerialUnit>,
    private readonly categories: CategoriesService,
    private readonly branches: BranchesService,
  ) {}

  /** Creates a product; optional opening stock goes into `branch`. */
  async create(dto: CreateProductDto, branch?: string) {
    // `branch` in the DTO is already resolved into the `branch` argument.
    const { openingStock, ...rest } = dto;
    const fields = { ...rest, branch: undefined };
    if (fields.category) await this.categories.findOne(fields.category);
    if (openingStock) {
      if (!branch) {
        throw new BadRequestException('"branch" is required for openingStock');
      }
      await this.branches.findActiveOrFail(branch);
    }
    let product: ProductDocument;
    try {
      product = await this.productModel.create(fields);
    } catch (err) {
      throw mapDuplicate(err);
    }
    if (openingStock && branch) {
      await this.increaseStock(branch, [
        { product: product._id, quantity: openingStock },
      ]);
    }
    return this.findOne(product.id, branch);
  }

  /**
   * Bulk import keyed by SKU: new SKUs are created (with opening stock in
   * `branch`), existing SKUs get their details/prices updated. Stock of
   * existing products is never touched here; use a stock count for that.
   */
  async importProducts(rows: ImportProductRow[], branch?: string) {
    if (branch) await this.branches.findActiveOrFail(branch);
    const skus = rows.map((r) => r.sku.toUpperCase());
    const existing = await this.productModel
      .find({ sku: { $in: skus } })
      .exec();
    const bySku = new Map(existing.map((p) => [p.sku, p]));

    let created = 0;
    let updated = 0;
    let stockAdded = 0;
    for (const row of rows) {
      const { openingStock, ...fields } = row;
      if (!fields.barcode) delete fields.barcode;
      const current = bySku.get(row.sku.toUpperCase());
      if (current) {
        current.set(fields);
        await current.save();
        updated++;
        continue;
      }
      const product = await this.productModel.create(fields);
      created++;
      if (openingStock && branch) {
        await this.increaseStock(branch, [
          { product: product._id, quantity: openingStock },
        ]);
        stockAdded += openingStock;
      }
    }
    return { created, updated, stockAdded };
  }

  /** Barcode -> SKU of the products already using these barcodes. */
  async findByBarcodes(codes: string[]): Promise<Map<string, string>> {
    const products = await this.productModel
      .find({ barcode: { $in: codes } })
      .select('barcode sku')
      .exec();
    return new Map(products.map((p) => [p.barcode!, p.sku]));
  }

  /** Products by SKU (upper-cased), for imports. */
  async findBySkus(skus: string[]): Promise<Map<string, ProductDocument>> {
    const products = await this.productModel
      .find({ sku: { $in: skus.map((s) => s.toUpperCase()) } })
      .exec();
    return new Map(products.map((p) => [p.sku, p]));
  }

  findAll(query: ProductQuery): Promise<ProductWithStock[]> {
    const match: Record<string, unknown> = {};
    if (query.search) {
      const rx = new RegExp(escapeRegex(query.search), 'i');
      match.$or = [{ name: rx }, { sku: rx }, { brand: rx }, { barcode: rx }];
    }
    if (query.category) {
      if (!isValidObjectId(query.category)) {
        throw new BadRequestException('"category" must be a category id');
      }
      match.category = oid(query.category);
    }
    const pipeline = this.withStock(match, query.branch);
    if (query.lowStock === 'true') {
      pipeline.push({
        $match: { $expr: { $lte: ['$quantity', '$reorderLevel'] } },
      });
    }
    pipeline.push({ $sort: { name: 1 } });
    return this.productModel.aggregate<ProductWithStock>(pipeline).exec();
  }

  async findOne(id: string, branch?: string): Promise<ProductWithStock> {
    const [product] = await this.productModel
      .aggregate<ProductWithStock>(this.withStock({ _id: oid(id) }, branch))
      .exec();
    if (!product) throw new NotFoundException(`Product ${id} not found`);
    return product;
  }

  /**
   * Scanner lookup: the product whose barcode or SKU is exactly `code`.
   * If it is a registered piece's serial instead, returns its product with
   * `scannedSerial` set (the POS puts that serial on the sale line).
   */
  async findByBarcode(
    code: string,
    branch?: string,
  ): Promise<ProductWithStock & { scannedSerial?: string }> {
    const value = code.trim();
    const [product] = await this.productModel
      .aggregate<ProductWithStock>(
        this.withStock(
          { $or: [{ barcode: value }, { sku: value.toUpperCase() }] },
          branch,
        ),
      )
      .exec();
    if (product) return product;

    const unit = await this.serialModel
      .findOne({ serial: normaliseSerial(value) })
      .exec();
    if (!unit) {
      throw new NotFoundException(`No product or serial "${value}"`);
    }
    if (unit.status === SerialStatus.Sold) {
      throw new BadRequestException(
        `Serial "${unit.serial}" is already sold (${unit.saleNo})`,
      );
    }
    return {
      ...(await this.findOne(String(unit.product), branch)),
      scannedSerial: unit.serial,
    };
  }

  /**
   * Low-stock report: for each branch (or just `branch`), the active
   * products whose stock there is at or below their reorder level.
   */
  async lowStock(branch?: string) {
    const branches = branch
      ? [await this.branches.findOne(branch)]
      : await this.branches.findActive();
    const report: {
      branch: { _id: Types.ObjectId; name: string };
      items: ProductWithStock[];
    }[] = [];
    for (const b of branches) {
      const items = await this.findAll({ branch: b.id, lowStock: 'true' });
      const active = items.filter((p) => p.isActive !== false);
      if (active.length)
        report.push({ branch: { _id: b._id, name: b.name }, items: active });
    }
    return report;
  }

  /** Loads every product referenced by the ids, failing if any is missing. */
  async findManyOrFail(ids: string[]): Promise<Map<string, ProductDocument>> {
    const unique = [...new Set(ids)];
    const products = await this.productModel
      .find({ _id: { $in: unique } })
      .exec();
    const map = new Map(products.map((p) => [p.id, p]));
    const missing = unique.filter((id) => !map.has(id));
    if (missing.length) {
      throw new NotFoundException(
        `Product(s) not found: ${missing.join(', ')}`,
      );
    }
    return map;
  }

  async update(id: string, dto: UpdateProductDto) {
    if (dto.category) await this.categories.findOne(dto.category);
    try {
      const product = await this.productModel
        .findByIdAndUpdate(id, dto, { new: true, runValidators: true })
        .exec();
      if (!product) throw new NotFoundException(`Product ${id} not found`);
    } catch (err) {
      throw mapDuplicate(err);
    }
    return this.findOne(id);
  }

  /** Deletes a product only when no branch has it in stock. */
  async remove(id: string): Promise<void> {
    const inStock = await this.stockModel
      .exists({ product: id, quantity: { $gt: 0 } })
      .exec();
    if (inStock) {
      throw new BadRequestException(
        'This product still has stock in a branch; adjust it to 0 or deactivate the product instead',
      );
    }
    const res = await this.productModel.findByIdAndDelete(id).exec();
    if (!res) throw new NotFoundException(`Product ${id} not found`);
    await this.stockModel.deleteMany({ product: id }).exec();
  }

  async adjust(id: string, branch: string, change: number) {
    await this.findManyOrFail([id]);
    await this.branches.findActiveOrFail(branch);
    if (change > 0) {
      await this.increaseStock(branch, [{ product: id, quantity: change }]);
    } else {
      await this.decreaseStock(branch, [{ product: id, quantity: -change }]);
    }
    return this.findOne(id, branch);
  }

  /** Current quantity of each product in one branch (0 when never stocked). */
  async getQuantities(
    branch: Id,
    products: Id[],
  ): Promise<Map<string, number>> {
    const rows = await this.stockModel
      .find({ branch: oid(branch), product: { $in: products.map(oid) } })
      .exec();
    const map = new Map(products.map((p) => [String(p), 0]));
    for (const r of rows) map.set(String(r.product), r.quantity);
    return map;
  }

  /** Sets a branch's quantity outright (stock counts). Returns the old quantity. */
  async setQuantity(
    branch: Id,
    product: Id,
    quantity: number,
  ): Promise<number> {
    const before = await this.stockModel
      .findOneAndUpdate(
        { branch: oid(branch), product: oid(product) },
        { $set: { quantity } },
        { upsert: true, new: false },
      )
      .exec();
    return before?.quantity ?? 0;
  }

  /** Adds stock to a branch for each line. */
  async increaseStock(branch: Id, changes: StockChange[]): Promise<void> {
    for (const c of changes) {
      await this.stockModel
        .updateOne(
          { branch: oid(branch), product: oid(c.product) },
          { $inc: { quantity: c.quantity } },
          { upsert: true },
        )
        .exec();
    }
  }

  /**
   * Removes stock from a branch for each line, never below zero.
   * All-or-nothing: on a shortfall, lines already applied are rolled back.
   */
  async decreaseStock(branch: Id, changes: StockChange[]): Promise<void> {
    const applied: StockChange[] = [];
    for (const c of changes) {
      const res = await this.stockModel
        .updateOne(
          {
            branch: oid(branch),
            product: oid(c.product),
            quantity: { $gte: c.quantity },
          },
          { $inc: { quantity: -c.quantity } },
        )
        .exec();
      if (res.matchedCount === 0) {
        await this.increaseStock(branch, applied);
        const [product, qty] = await Promise.all([
          this.productModel.findById(c.product).exec(),
          this.getQuantities(branch, [c.product]),
        ]);
        if (!product) {
          throw new NotFoundException(`Product ${String(c.product)} not found`);
        }
        throw new BadRequestException(
          `Not enough stock for "${product.name}" in this branch: available ${qty.get(String(c.product))}, required ${c.quantity}`,
        );
      }
      applied.push(c);
    }
  }

  /** Product pipeline with per-branch stock and category name attached. */
  private withStock(
    match: Record<string, unknown>,
    branch?: string,
  ): PipelineStage[] {
    const stockMatch: Record<string, unknown> = {
      $expr: { $eq: ['$product', '$$pid'] },
    };
    if (branch) stockMatch.branch = oid(branch);
    return [
      { $match: match },
      {
        $lookup: {
          from: this.stockModel.collection.name,
          let: { pid: '$_id' },
          pipeline: [
            { $match: stockMatch },
            {
              $lookup: {
                from: 'branches',
                localField: 'branch',
                foreignField: '_id',
                pipeline: [{ $project: { name: 1 } }],
                as: 'branch',
              },
            },
            { $unwind: '$branch' },
            { $project: { _id: 0, branch: 1, quantity: 1 } },
          ],
          as: 'stock',
        },
      },
      { $addFields: { quantity: { $sum: '$stock.quantity' } } },
      {
        $lookup: {
          from: 'categories',
          localField: 'category',
          foreignField: '_id',
          pipeline: [{ $project: { name: 1 } }],
          as: 'category',
        },
      },
      { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
    ];
  }
}

function mapDuplicate(err: unknown): unknown {
  const e = err as { code?: number; keyPattern?: Record<string, unknown> };
  if (e?.code === 11000) {
    return new ConflictException(
      e.keyPattern?.barcode
        ? 'Another product already has this barcode'
        : 'A product with this SKU already exists',
    );
  }
  return err;
}
