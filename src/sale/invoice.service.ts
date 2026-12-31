import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import PDFDocument from 'pdfkit';
import * as QRCode from 'qrcode';
import { existsSync } from 'fs';
import { FbrStatus, SaleDocument } from './schemas/sale.schema';

/** Renders a sale as an A4 PDF bill. Shop details come from .env. */
@Injectable()
export class InvoiceService {
  constructor(private readonly config: ConfigService) {}

  /** `sale.branch` should be populated so the branch's details print. */
  async render(sale: SaleDocument): Promise<Buffer> {
    const branch = sale.branch as unknown as {
      name?: string;
      address?: string;
      phone?: string;
    } | null;
    const shop = {
      name: this.config.get<string>('SHOP_NAME', 'Vafe Cafe'),
      branch: branch?.name ?? '',
      address: branch?.address || this.config.get<string>('SHOP_ADDRESS', ''),
      phone: branch?.phone || this.config.get<string>('SHOP_PHONE', ''),
      currency: this.config.get<string>('SHOP_CURRENCY', 'Rs'),
    };
    const money = (n: number) =>
      `${shop.currency} ${n.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;

    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    const chunks: Buffer[] = [];
    doc.on('data', (c: Buffer) => chunks.push(c));
    const done = new Promise<Buffer>((resolve, reject) => {
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);
    });

    const left = 50;
    const right = doc.page.width - 50;
    const width = right - left;

    // Header
    doc.font('Helvetica-Bold').fontSize(20).text(shop.name, left, 50);
    doc.font('Helvetica').fontSize(9).fillColor('#555');
    if (shop.branch) doc.text(shop.branch);
    if (shop.address) doc.text(shop.address);
    if (shop.phone) doc.text(`Phone: ${shop.phone}`);
    doc
      .font('Helvetica-Bold')
      .fontSize(16)
      .fillColor('#000')
      .text('INVOICE', left, 50, { width, align: 'right' });
    doc
      .font('Helvetica')
      .fontSize(9)
      .text(`Invoice #: ${sale.saleNo}`, { width, align: 'right' })
      .text(`Date: ${formatDate(sale.date)}`, { width, align: 'right' })
      .text(
        `Payment: ${sale.paymentMethodName ?? 'Cash'}${sale.paymentReference ? ` (${sale.paymentReference})` : ''}`,
        { width, align: 'right' },
      );
    if (sale.isVoid) {
      doc
        .save()
        .rotate(-30, { origin: [doc.page.width / 2, doc.page.height / 2] })
        .font('Helvetica-Bold')
        .fontSize(110)
        .fillColor('#d32f2f')
        .opacity(0.15)
        .text('VOID', 0, doc.page.height / 2 - 60, {
          width: doc.page.width,
          align: 'center',
        })
        .restore()
        .opacity(1)
        .fillColor('#000');
    }

    // Customer
    doc.moveDown(2);
    let y = Math.max(doc.y, 130);
    doc.font('Helvetica-Bold').fontSize(10).text('Bill to:', left, y);
    doc.font('Helvetica').text(sale.customerName || 'Walk-in');
    if (sale.customerPhone) doc.text(sale.customerPhone);

    // Items table
    const cols = [
      { label: '#', x: left, w: 25, align: 'left' as const },
      { label: 'Item', x: left + 25, w: 200, align: 'left' as const },
      { label: 'Qty', x: left + 225, w: 40, align: 'right' as const },
      { label: 'Price', x: left + 265, w: 80, align: 'right' as const },
      { label: 'Discount', x: left + 345, w: 70, align: 'right' as const },
      {
        label: 'Total',
        x: left + 415,
        w: width - 415,
        align: 'right' as const,
      },
    ];
    y = doc.y + 20;
    doc
      .rect(left, y - 5, width, 20)
      .fill('#f0f0f0')
      .fillColor('#000');
    doc.font('Helvetica-Bold').fontSize(9);
    for (const c of cols) {
      doc.text(c.label, c.x + 4, y, { width: c.w - 8, align: c.align });
    }
    y += 22;

    doc.font('Helvetica').fontSize(9);
    sale.items.forEach((item, i) => {
      let name = item.offerName
        ? `${item.productName}\n${item.sku} · ${item.offerName}`
        : `${item.productName}\n${item.sku}`;
      if (item.serials?.length) name += `\nS/N: ${item.serials.join(', ')}`;
      const cells = [
        String(i + 1),
        name,
        String(item.quantity),
        money(item.unitPrice),
        item.discount ? `-${money(item.discount)}` : '-',
        money(item.lineTotal),
      ];
      const rowHeight = Math.max(
        ...cells.map((t, k) => doc.heightOfString(t, { width: cols[k].w - 8 })),
      );
      if (y + rowHeight > doc.page.height - 150) {
        doc.addPage();
        y = 50;
      }
      cells.forEach((t, k) =>
        doc.text(t, cols[k].x + 4, y, {
          width: cols[k].w - 8,
          align: cols[k].align,
        }),
      );
      y += rowHeight + 8;
      doc
        .moveTo(left, y - 4)
        .lineTo(right, y - 4)
        .strokeColor('#e0e0e0')
        .stroke();
    });

    // Totals
    y += 8;
    const totalsRow = (label: string, value: string, bold = false) => {
      doc.font(bold ? 'Helvetica-Bold' : 'Helvetica').fontSize(bold ? 11 : 9);
      doc.text(label, right - 250, y, { width: 140, align: 'right' });
      doc.text(value, right - 110, y, { width: 110, align: 'right' });
      y += bold ? 18 : 14;
    };
    totalsRow('Subtotal', money(sale.subtotal));
    if (sale.itemDiscount) {
      totalsRow('Item offers', `-${money(sale.itemDiscount)}`);
    }
    if (sale.billDiscount) {
      totalsRow(
        sale.billOfferName ? `Offer: ${sale.billOfferName}` : 'Bill offer',
        `-${money(sale.billDiscount)}`,
      );
    }
    if (sale.discount) totalsRow('Discount', `-${money(sale.discount)}`);
    if (sale.fbrServiceFee) {
      totalsRow('FBR POS service fee', money(sale.fbrServiceFee));
    }
    doc
      .moveTo(right - 250, y)
      .lineTo(right, y)
      .strokeColor('#000')
      .stroke();
    y += 6;
    totalsRow('Total', money(sale.total), true);
    if (sale.taxIncluded) {
      totalsRow('Sales tax included', money(sale.taxIncluded));
    }
    if (sale.amountTendered != null) {
      totalsRow('Cash received', money(sale.amountTendered));
      totalsRow('Change', money(sale.changeDue ?? 0));
    }

    if (sale.note) {
      doc
        .font('Helvetica')
        .fontSize(9)
        .text(`Note: ${sale.note}`, left, y + 10);
      y = doc.y;
    }

    // FBR block: fiscal invoice number + QR code (only once FBR issued one).
    if (sale.fbr?.invoiceNumber) {
      const qr = await QRCode.toBuffer(sale.fbr.invoiceNumber, {
        version: 2,
        errorCorrectionLevel: 'L',
        margin: 1,
        width: 216,
      });
      const top = Math.max(y + 20, doc.y + 20);
      const logo = this.config.get<string>('FBR_LOGO_PATH');
      let textLeft = left + 85;
      doc.image(qr, left, top, { width: 72, height: 72 }); // 1 inch
      if (logo && existsSync(logo)) {
        doc.image(logo, left + 80, top, { height: 40 });
        textLeft = left + 175;
      }
      doc
        .font('Helvetica-Bold')
        .fontSize(10)
        .fillColor('#000')
        .text('FBR Invoice #', textLeft, top + 8)
        .font('Helvetica')
        .fontSize(11)
        .text(sale.fbr.invoiceNumber)
        .fontSize(8)
        .fillColor('#555')
        .text(`POS ID ${sale.fbr.posId ?? ''} · Verify on FBR Tax Asaan app`);
      if (sale.fbrCredit?.invoiceNumber) {
        doc.text(`Credit note FBR #: ${sale.fbrCredit.invoiceNumber}`);
      }
      doc.fillColor('#000');
    } else if (
      sale.fbr?.status === FbrStatus.Pending ||
      sale.fbr?.status === FbrStatus.Failed
    ) {
      doc
        .font('Helvetica')
        .fontSize(8)
        .fillColor('#b26a00')
        .text(
          'FBR invoice number pending: reprint once it is issued.',
          left,
          y + 20,
        )
        .fillColor('#000');
    }
    doc
      .fontSize(9)
      .fillColor('#555')
      .text('Thank you for shopping with us!', left, doc.page.height - 80, {
        width,
        align: 'center',
      });

    doc.end();
    return done;
  }
}

function formatDate(d: Date): string {
  return new Date(d).toLocaleString('en-GB', {
    timeZone: 'Asia/Karachi',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
