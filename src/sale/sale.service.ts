import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { QueryFilter, Model, Types } from 'mongoose';
import { FbrStatus, Sale, SaleDocument } from './schemas/sale.schema';
import { CreateSaleDto } from './dto/create-sale.dto';
import { UpdateSaleDto } from './dto/update-sale.dto';
import { InventoryService } from '../inventory/inventory.service';
import { BranchesService } from '../branches/branches.service';
import { CounterService } from '../common/counter.service';
import { buildLineItems, round2 } from '../common/build-line-items';
import { dateRangeFilter } from '../common/date-range';
import { escapeRegex } from '../common/escape-regex';
import { OffersService } from '../offers/offers.service';
import { PaymentMethodsService } from '../payment-methods/payment-methods.service';
import { PaymentKind } from '../payment-methods/payment-method.schema';
import { CustomersService } from '../customers/customers.service';
import { FbrService } from '../fbr/fbr.service';
import { SerialsService } from '../inventory/serials.service';

/** `branch` limits every lookup to one branch; undefined = all branches. */
interface Scope {
  branch?: string;
}

/** Voided sales stay in the database (FBR has them) but never count. */
export const NOT_VOID = { isVoid: { $ne: true } };

@Injectable()
export class SaleService {
  constructor(
    @InjectModel(Sale.name) private readonly saleModel: Model<Sale>,
    private readonly inventory: InventoryService,
    private readonly branches: BranchesService,
    private readonly counter: CounterService,
    private readonly offers: OffersService,
    private readonly paymentMethods: PaymentMethodsService,
    private readonly customers: CustomersService,
    private readonly fbr: FbrService,
    private readonly serials: SerialsService,
  ) {}

  /**
   * Records a sale in `branch` and deducts stock there. Active offers are
   * applied automatically (best product/category offer per line, then the
   * best bill offer), followed by any manual `discount`. If the branch is
   * FBR-enabled the FBR service fee is added and the invoice is reported.
   */
  async create(
    dto: CreateSaleDto,
    branch: string,
    userId: string,
  ): Promise<SaleDocument> {
    await this.branches.findActiveOrFail(branch);
    const {
      applyOffers = true,
      paymentMethod: methodId,
      customer: customerId,
      ...saleFields
    } = dto;
    const method = await this.paymentMethods.resolveForSale(methodId);
    if (method.requiresReference && !dto.paymentReference) {
      throw new BadRequestException(
        `"paymentReference" is required for ${method.name} (approval code / transaction id)`,
      );
    }

    const { lines, subtotal, categories } = await buildLineItems(
      this.inventory,
      dto.items,
      'salePrice',
    );
    // Serial-tracked products: one registered, unsold serial per unit.
    const lineSerials = await this.serials.validateForSale(
      lines.map((l, i) => ({ ...l, serials: dto.items[i].serials })),
    );
    lines.forEach((l, i) => {
      if (lineSerials[i].length) l.serials = lineSerials[i];
    });
    const soldSerials = lineSerials.flat();

    let billDiscount = 0;
    let billOfferName: string | undefined;
    if (applyOffers) {
      const pricing = await this.offers.price(
        lines.map((l, i) => ({ ...l, category: categories[i] })),
      );
      lines.forEach((line, i) => {
        const d = pricing.lineDiscounts[i];
        line.discount = d.amount;
        line.offerName = d.offerName;
        line.lineTotal = round2(line.unitPrice * line.quantity - d.amount);
      });
      billDiscount = pricing.billDiscount.amount;
      billOfferName = pricing.billDiscount.offerName;
    }

    const itemDiscount = round2(lines.reduce((s, l) => s + l.discount, 0));
    const afterOffers = round2(subtotal - itemDiscount - billDiscount);
    const discount = dto.discount ?? 0;
    if (discount > afterOffers) {
      throw new BadRequestException(
        `Discount cannot exceed the amount after offers (${afterOffers})`,
      );
    }
    const goodsTotal = round2(afterOffers - discount);

    const saleNo = await this.counter.next('SAL');
    const date = dto.date ? new Date(dto.date) : new Date();
    const customer = await this.customers.checkForSale(
      customerId,
      method.kind,
      goodsTotal, // close enough for the limit check; fee is at most a few rupees
    );
    const fbr = await this.fbr.prepare(branch, {
      saleNo,
      date,
      items: lines,
      billLevelDiscount: round2(billDiscount + discount),
      paymentMode: method.fbrPaymentMode,
      buyer: customer
        ? {
            ntn: customer.ntn,
            cnic: customer.cnic,
            name: customer.name,
            phone: customer.phone,
          }
        : { name: dto.customerName, phone: dto.customerPhone },
    });
    const fbrServiceFee =
      fbr.status === FbrStatus.NotRequired ? 0 : this.fbr.serviceFee;
    const total = round2(goodsTotal + fbrServiceFee);
    // Tax is only tracked for FBR-registered (FBR-enabled) branches.
    const taxIncluded = fbr.payload
      ? Number(
          (fbr.payload as { TotalTaxCharged?: number }).TotalTaxCharged ?? 0,
        )
      : 0;

    let changeDue: number | undefined;
    if (dto.amountTendered != null) {
      if (method.kind !== PaymentKind.Cash) {
        throw new BadRequestException(
          '"amountTendered" is only for cash sales',
        );
      }
      if (dto.amountTendered < total) {
        throw new BadRequestException(
          `Cash given (${dto.amountTendered}) is less than the bill (${total})`,
        );
      }
      changeDue = round2(dto.amountTendered - total);
    }

    // Deduct first: fails with a clear message if stock is short.
    await this.inventory.decreaseStock(branch, lines);
    const saleId = new Types.ObjectId();
    const customerName = customer?.name ?? dto.customerName;
    const customerPhone = customer?.phone ?? dto.customerPhone;
    try {
      await this.serials.markSold(soldSerials, {
        _id: saleId,
        saleNo,
        branch,
        date,
        customerName,
        customerPhone,
      });
    } catch (err) {
      await this.inventory.increaseStock(branch, lines);
      throw err;
    }
    let sale: SaleDocument;
    try {
      sale = await this.saleModel.create({
        _id: saleId,
        ...saleFields,
        date,
        branch,
        createdBy: userId,
        saleNo,
        customer: customer?._id,
        customerName,
        customerPhone,
        items: lines,
        subtotal,
        itemDiscount,
        billDiscount,
        billOfferName,
        discount,
        fbrServiceFee,
        total,
        taxIncluded,
        paymentMethod: method._id,
        paymentMethodName: method.name,
        paymentKind: method.kind,
        changeDue,
        fbr,
      });
    } catch (err) {
      await this.serials.releaseSale(saleId);
      await this.inventory.increaseStock(branch, lines);
      throw err;
    }

    // Report to FBR right away; if FBR is down the sale still stands and
    // the background job keeps retrying.
    if (fbr.status === FbrStatus.Pending) {
      await this.fbr.report(sale._id);
    }
    return this.findOne(sale.id, {});
  }

  findAll(
    query: Scope & {
      from?: string;
      to?: string;
      customer?: string;
      includeVoid?: string;
      fbrStatus?: string;
    },
  ) {
    const filter: QueryFilter<Sale> = { ...dateRangeFilter(query) };
    if (query.includeVoid !== 'true') Object.assign(filter, NOT_VOID);
    if (query.branch) filter.branch = query.branch;
    if (query.fbrStatus) filter['fbr.status'] = query.fbrStatus as FbrStatus;
    if (query.customer) {
      filter.customerName = new RegExp(escapeRegex(query.customer), 'i');
    }
    return this.saleModel
      .find(filter)
      .select('-fbr.payload -fbrCredit.payload')
      .populate('branch', 'name code')
      .populate('createdBy', 'name')
      .sort({ date: -1 })
      .exec();
  }

  /** Totals for a date range: overall, per branch and per payment method. */
  async summary(query: Scope & { from?: string; to?: string }) {
    const match: Record<string, unknown> = {
      ...dateRangeFilter(query),
      ...NOT_VOID,
    };
    if (query.branch) match.branch = new Types.ObjectId(query.branch);
    const totals = {
      count: { $sum: 1 },
      revenue: { $sum: '$total' },
      discount: {
        $sum: {
          $add: [
            { $ifNull: ['$itemDiscount', 0] },
            { $ifNull: ['$billDiscount', 0] },
            '$discount',
          ],
        },
      },
      tax: { $sum: { $ifNull: ['$taxIncluded', 0] } },
      unitsSold: { $sum: { $sum: '$items.quantity' } },
    };
    const [result] = await this.saleModel
      .aggregate<{
        overall: object[];
        byBranch: object[];
        byPayment: object[];
      }>([
        { $match: match },
        {
          $facet: {
            overall: [{ $group: { _id: null, ...totals } }],
            byBranch: [
              { $group: { _id: '$branch', ...totals } },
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
              { $sort: { revenue: -1 } },
            ],
            byPayment: [
              {
                $group: {
                  _id: { $ifNull: ['$paymentMethodName', 'Cash'] },
                  count: { $sum: 1 },
                  amount: { $sum: '$total' },
                },
              },
              { $project: { _id: 0, method: '$_id', count: 1, amount: 1 } },
              { $sort: { amount: -1 } },
            ],
          },
        },
      ])
      .exec();
    const empty = { count: 0, revenue: 0, discount: 0, tax: 0, unitsSold: 0 };
    const overall = (result?.overall[0] as Record<string, unknown>) ?? empty;
    delete overall._id;
    return {
      ...overall,
      byBranch: (result?.byBranch ?? []).map((b) => {
        const { _id, ...rest } = b as Record<string, unknown>;
        void _id;
        return rest;
      }),
      byPayment: result?.byPayment ?? [],
    };
  }

  /** Loads a sale (unpopulated) the caller is allowed to see. */
  private async getOwned(id: string, scope: Scope): Promise<SaleDocument> {
    const sale = await this.saleModel.findById(id).exec();
    if (!sale || (scope.branch && String(sale.branch) !== scope.branch)) {
      throw new NotFoundException(`Sale ${id} not found`);
    }
    return sale;
  }

  async findOne(id: string, scope: Scope): Promise<SaleDocument> {
    const sale = await this.getOwned(id, scope);
    await sale.populate([
      { path: 'branch', select: 'name code address phone' },
      { path: 'createdBy', select: 'name' },
      { path: 'voidedBy', select: 'name' },
    ]);
    return sale;
  }

  async update(
    id: string,
    dto: UpdateSaleDto,
    scope: Scope,
  ): Promise<SaleDocument> {
    const sale = await this.getOwned(id, scope);
    if (sale.isVoid) throw new BadRequestException('This sale is void');
    sale.set(dto);
    await sale.save();
    return this.findOne(id, scope);
  }

  /**
   * Voids a sale: stock goes back to its branch, it stops counting in
   * reports/udhaar, and if FBR already has it a credit note is sent.
   * The sale itself is kept for the audit trail.
   */
  async void(
    id: string,
    scope: Scope,
    userId: string,
    reason?: string,
  ): Promise<SaleDocument> {
    const sale = await this.getOwned(id, scope);
    if (sale.isVoid) throw new BadRequestException('This sale is already void');
    await this.inventory.increaseStock(sale.branch, sale.items);
    await this.serials.releaseSale(sale._id);
    sale.isVoid = true;
    sale.voidedAt = new Date();
    sale.voidedBy = new Types.ObjectId(userId);
    sale.voidReason = reason;
    const credit = this.fbr.creditNoteFor(sale);
    if (credit) {
      sale.fbrCredit = credit;
    } else if (sale.fbr?.status !== FbrStatus.Success) {
      // Never reached FBR, so nothing to cancel there; stop retrying it.
      sale.fbr.status = FbrStatus.NotRequired;
      sale.markModified('fbr');
    }
    await sale.save();
    if (credit) await this.fbr.report(sale._id, 'fbrCredit');
    return this.findOne(id, scope);
  }
}
