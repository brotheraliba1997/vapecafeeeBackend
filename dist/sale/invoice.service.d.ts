import { ConfigService } from '@nestjs/config';
import { SaleDocument } from './schemas/sale.schema';
export declare class InvoiceService {
    private readonly config;
    constructor(config: ConfigService);
    render(sale: SaleDocument): Promise<Buffer>;
}
