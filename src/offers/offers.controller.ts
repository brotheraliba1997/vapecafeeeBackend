import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { OffersService } from './offers.service';
import { CreateOfferDto, UpdateOfferDto } from './dto/offer.dto';
import { RequirePermissions } from '../auth/decorators';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe';

@Controller('offers')
export class OffersController {
  constructor(private readonly offers: OffersService) {}

  @Post()
  @RequirePermissions('offer.manage')
  create(@Body() dto: CreateOfferDto) {
    return this.offers.create(dto);
  }

  /** GET /offers?active=true&scope=bill */
  @Get()
  @RequirePermissions('offer.read')
  findAll(@Query('active') active?: string, @Query('scope') scope?: string) {
    return this.offers.findAll({ active, scope });
  }

  @Get(':id')
  @RequirePermissions('offer.read')
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.offers.findOne(id);
  }

  @Patch(':id')
  @RequirePermissions('offer.manage')
  update(
    @Param('id', ParseObjectIdPipe) id: string,
    @Body() dto: UpdateOfferDto,
  ) {
    return this.offers.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @RequirePermissions('offer.manage')
  remove(@Param('id', ParseObjectIdPipe) id: string) {
    return this.offers.remove(id);
  }
}
